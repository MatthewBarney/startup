export const GameEvent = {
  PlayerJoined: 'playerJoined',
  GameStarted: 'gameStarted',
  GameCompleted: 'gameCompleted',
};

const MOCK_PLAYERS = ['Mock Alice', 'Mock Bob', 'Mock Carla', 'Mock David'];
const EVENT_INTERVAL_MS = 4000;

function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}

class GameEventNotifier {
  handlers = [];
  timer = null;
  nextId = 1;

  addHandler(handler) {
    this.handlers.push(handler);
    if (!this.timer) {
      this.timer = setInterval(() => this.broadcastEvent(this.createMockEvent()), EVENT_INTERVAL_MS);
    }
  }

  removeHandler(handler) {
    this.handlers = this.handlers.filter((h) => h !== handler);
    if (this.handlers.length === 0 && this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  broadcastEvent(event) {
    this.handlers.forEach((handler) => handler(event));
  }

  createMockEvent() {
    const type = pick(Object.values(GameEvent));
    const player = pick(MOCK_PLAYERS);
    const opponent = pick(MOCK_PLAYERS.filter((name) => name !== player));
    let message = `${player} joined the lobby.`;
    if (type === GameEvent.GameStarted) {
      message = `${player} started a game against ${opponent}.`;
    } else if (type === GameEvent.GameCompleted) {
      message = Math.random() < 0.5 ? `${player} beat ${opponent}.` : `${player} and ${opponent} drew.`;
    }
    return { id: this.nextId++, type, message, time: new Date() };
  }
}

export const GameNotifier = new GameEventNotifier();
