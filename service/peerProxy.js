const { WebSocketServer, WebSocket } = require('ws');
const uuid = require('uuid');
const database = require('./database');

const authCookieName = 'token';
const maxMessageBytes = 1024;
const pingIntervalMs = 10000;

const modes = ['friend', 'computer'];
const difficulties = ['Easy', 'Medium', 'Hard'];
const winners = ['White', 'Black', null];
const reasons = [
  'checkmate',
  'stalemate',
  'insufficient material',
  'threefold repetition',
  'fifty-move rule',
  'resignation',
];
const allowedFields = {
  playerJoined: [],
  gameStarted: ['mode', 'difficulty'],
  gameCompleted: ['mode', 'winner', 'reason'],
};

function peerProxy(httpServer) {
  const socketServer = new WebSocketServer({ noServer: true, maxPayload: maxMessageBytes });

  httpServer.on('upgrade', async (req, socket, head) => {
    socket.on('error', () => socket.destroy());

    try {
      if (req.url.split('?')[0] !== '/ws') {
        rejectUpgrade(socket, 400, 'Bad Request');
        return;
      }
      if (!isSameOrigin(req)) {
        rejectUpgrade(socket, 403, 'Forbidden');
        return;
      }

      const token = getToken(req);
      const user = await database.getUserByToken(token);
      if (!user) {
        rejectUpgrade(socket, 401, 'Unauthorized');
        return;
      }

      socketServer.handleUpgrade(req, socket, head, (webSocket) => {
        webSocket.token = token;
        webSocket.usernameKey = user.usernameKey;
        socketServer.emit('connection', webSocket, req);
      });
    } catch {
      rejectUpgrade(socket, 500, 'Internal Server Error');
    }
  });

  socketServer.on('connection', (socket) => {
    socket.isAlive = true;
    socket.pending = Promise.resolve();

    socket.on('message', (data, isBinary) => {
      socket.pending = socket.pending
        .then(() => handleMessage(socketServer, socket, data, isBinary))
        .catch(() => {});
    });

    socket.on('pong', () => {
      socket.isAlive = true;
    });

    socket.on('error', () => socket.terminate());
  });

  const pingTimer = setInterval(() => {
    socketServer.clients.forEach((client) => {
      if (client.isAlive === false) return client.terminate();

      client.isAlive = false;
      client.ping();
    });
  }, pingIntervalMs);

  socketServer.on('close', () => clearInterval(pingTimer));

  return socketServer;
}

function rejectUpgrade(socket, status, text) {
  socket.write(`HTTP/1.1 ${status} ${text}\r\nConnection: close\r\nContent-Length: 0\r\n\r\n`);
  socket.destroy();
}

function isSameOrigin(req) {
  try {
    const origin = new URL(req.headers.origin);
    return (origin.protocol === 'http:' || origin.protocol === 'https:') && origin.host === req.headers.host;
  } catch {
    return false;
  }
}

function getToken(req) {
  const header = req.headers.cookie;
  if (!header) return null;

  for (const part of header.split(';')) {
    const index = part.indexOf('=');
    if (index > 0 && part.slice(0, index).trim() === authCookieName) {
      return decodeURIComponent(part.slice(index + 1).trim());
    }
  }
  return null;
}

async function getSession(socket) {
  const user = await database.getUserByToken(socket.token);
  return user && user.usernameKey === socket.usernameKey ? user : null;
}

function sendError(socket, msg) {
  if (socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({ type: 'error', msg }));
  }
}

function parseEvent(text) {
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    return { error: 'Message must be valid JSON' };
  }
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'Message must be a JSON object' };
  }

  const { type, ...fields } = body;
  if (typeof type !== 'string' || !Object.hasOwn(allowedFields, type)) {
    return { error: 'Unsupported event type' };
  }
  if (Object.keys(fields).some((field) => !allowedFields[type].includes(field))) {
    return { error: 'Message contains unexpected fields' };
  }

  if (type === 'playerJoined') {
    return { event: { type } };
  }
  if (!modes.includes(fields.mode)) {
    return { error: 'Mode must be friend or computer' };
  }
  if (type === 'gameStarted') {
    if (fields.mode === 'computer' && !difficulties.includes(fields.difficulty)) {
      return { error: 'Difficulty must be Easy, Medium or Hard' };
    }
    return {
      event: { type, mode: fields.mode, difficulty: fields.mode === 'computer' ? fields.difficulty : null },
    };
  }
  if (!winners.includes(fields.winner)) {
    return { error: 'Winner must be White, Black or null' };
  }
  if (!reasons.includes(fields.reason)) {
    return { error: 'Unsupported game result reason' };
  }
  return { event: { type, mode: fields.mode, winner: fields.winner, reason: fields.reason } };
}

async function handleMessage(socketServer, socket, data, isBinary) {
  let sender;
  try {
    sender = await getSession(socket);
  } catch {
    sendError(socket, 'Unable to verify your session');
    return;
  }
  if (!sender) {
    socket.close(1008, 'Session expired');
    return;
  }
  if (isBinary) {
    sendError(socket, 'Message must be text');
    return;
  }

  const { event, error } = parseEvent(data.toString());
  if (error) {
    sendError(socket, error);
    return;
  }

  const message = JSON.stringify({
    id: uuid.v4(),
    username: sender.username,
    timestamp: new Date().toISOString(),
    ...event,
  });
  await broadcast(socketServer, socket, message);
}

async function broadcast(socketServer, sender, message) {
  const recipients = [...socketServer.clients].filter(
    (client) => client !== sender && client.readyState === WebSocket.OPEN
  );

  await Promise.all(
    recipients.map(async (client) => {
      try {
        if (await getSession(client)) {
          client.send(message);
        } else {
          client.close(1008, 'Session expired');
        }
      } catch {
        return;
      }
    })
  );
}

module.exports = { peerProxy };
