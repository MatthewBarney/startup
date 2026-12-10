export const GameEvent = {
  PlayerJoined: 'playerJoined',
  GameStarted: 'gameStarted',
  GameCompleted: 'gameCompleted',
};

export const ConnectionStatus = {
  Disconnected: 'disconnected',
  Connecting: 'connecting',
  Connected: 'connected',
};

const RECONNECT_DELAY_MS = 3000;
const POLICY_VIOLATION = 1008;

function describeEvent(event) {
  if (event.type === GameEvent.PlayerJoined) {
    return `${event.username} joined.`;
  }
  if (event.type === GameEvent.GameStarted) {
    const game = event.mode === 'computer' && event.difficulty ? `a game against the computer (${event.difficulty})` : event.mode === 'computer' ? 'a game against the computer' : 'a two-player game';
    return `${event.username} started ${game}.`;
  }
  const game = event.mode === 'computer' ? 'a game against the computer' : 'a two-player game';
  const outcome = event.winner ? `${event.winner} won` : 'it was a draw';
  return `${event.username} finished ${game}: ${outcome} by ${event.reason}.`;
}

function parseEvent(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    return null;
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return null;
  if (typeof data.id !== 'string' || typeof data.username !== 'string') return null;
  if (!Object.values(GameEvent).includes(data.type)) return null;
  const time = new Date(data.timestamp);
  if (typeof data.timestamp !== 'string' || Number.isNaN(time.getTime())) return null;
  return { id: data.id, type: data.type, message: describeEvent(data), time };
}

class GameEventNotifier {
  handlers = [];
  statusHandlers = [];
  errorHandlers = [];
  socket = null;
  status = ConnectionStatus.Disconnected;
  reconnectTimer = null;
  stopped = false;
  generation = 0;

  addHandler(handler) {
    if (this.handlers.includes(handler)) return;
    if (this.handlers.length === 0) this.stopped = false;
    this.handlers.push(handler);
    this.connect();
  }

  removeHandler(handler) {
    this.handlers = this.handlers.filter((h) => h !== handler);
    if (this.handlers.length === 0) this.disconnect();
  }

  addStatusHandler(handler) {
    if (!this.statusHandlers.includes(handler)) this.statusHandlers.push(handler);
  }

  removeStatusHandler(handler) {
    this.statusHandlers = this.statusHandlers.filter((h) => h !== handler);
  }

  addErrorHandler(handler) {
    if (!this.errorHandlers.includes(handler)) this.errorHandlers.push(handler);
  }

  removeErrorHandler(handler) {
    this.errorHandlers = this.errorHandlers.filter((h) => h !== handler);
  }

  getStatus() {
    return this.status;
  }

  broadcastEvent(type, details = {}) {
    if (!this.socket || this.socket.readyState !== WebSocket.OPEN) return false;
    this.socket.send(JSON.stringify({ type, ...details }));
    return true;
  }

  connect() {
    if (this.socket || this.stopped || this.handlers.length === 0) return;
    const protocol = window.location.protocol === 'http:' ? 'ws' : 'wss';
    clearTimeout(this.reconnectTimer);
    this.reconnectTimer = null;
    this.generation++;
    const socket = new WebSocket(`${protocol}://${window.location.host}/ws`);
    this.socket = socket;
    this.setStatus(ConnectionStatus.Connecting);

    socket.onopen = () => {
      if (this.socket !== socket) return;
      this.setStatus(ConnectionStatus.Connected);
    };

    socket.onmessage = (message) => {
      if (this.socket !== socket) return;
      this.receive(message.data);
    };

    socket.onclose = (closeEvent) => {
      if (this.socket !== socket) return;
      this.socket = null;
      this.setStatus(ConnectionStatus.Disconnected);
      if (closeEvent.code === POLICY_VIOLATION) {
        this.stopped = true;
        return;
      }
      this.scheduleReconnect();
    };
  }

  scheduleReconnect() {
    if (this.reconnectTimer || this.stopped || this.handlers.length === 0) return;
    this.reconnectTimer = setTimeout(async () => {
      this.reconnectTimer = null;
      if (this.stopped || this.handlers.length === 0) return;
      const generation = this.generation;
      const valid = await this.sessionIsValid();
      if (generation !== this.generation) return;
      if (!valid) {
        this.stopped = true;
        return;
      }
      this.connect();
    }, RECONNECT_DELAY_MS);
  }

  async sessionIsValid() {
    try {
      const response = await fetch('/api/auth/me');
      return response.status !== 401;
    } catch {
      return true;
    }
  }

  disconnect() {
    this.stopped = false;
    this.generation++;
    clearTimeout(this.reconnectTimer);
    this.reconnectTimer = null;
    const socket = this.socket;
    this.socket = null;
    if (socket) socket.close();
    this.setStatus(ConnectionStatus.Disconnected);
  }

  receive(text) {
    if (typeof text !== 'string') return;
    let data = null;
    try {
      data = JSON.parse(text);
    } catch {
      return;
    }
    if (data && data.type === 'error') {
      if (typeof data.msg === 'string') this.errorHandlers.forEach((handler) => handler(data.msg));
      return;
    }
    const event = parseEvent(text);
    if (event) this.handlers.forEach((handler) => handler(event));
  }

  setStatus(status) {
    if (this.status === status) return;
    this.status = status;
    this.statusHandlers.forEach((handler) => handler(status));
  }
}

export const GameNotifier = new GameEventNotifier();
