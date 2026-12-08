const cookieParser = require('cookie-parser');
const bcrypt = require('bcryptjs');
const express = require('express');
const uuid = require('uuid');
const database = require('./database');
const app = express();

const authCookieName = 'token';

let users = [];
let savedGames = [];
let results = [];
let preferences = [];

const modes = ['friend', 'computer'];
const difficulties = ['Easy', 'Medium', 'Hard'];
const defaultPreferences = { mode: 'friend', difficulty: 'Medium' };

const port = process.argv.length > 2 ? process.argv[2] : 4000;

app.set('trust proxy', 1);

app.use(express.json());

app.use(cookieParser());

app.use(express.static('public'));

const apiRouter = express.Router();
app.use('/api', apiRouter);

apiRouter.get('/health', (_req, res) => {
  res.send({ msg: '6D Chess service is running' });
});

apiRouter.post('/auth/create', async (req, res) => {
  const { username, password } = req.body ?? {};
  const error = validateCredentials(username, password);
  if (error) {
    res.status(400).send({ msg: error });
    return;
  }

  if (findUser('username', username.trim())) {
    res.status(409).send({ msg: 'That username is already taken' });
    return;
  }

  const user = await createUser(username.trim(), password);
  if (!user) {
    res.status(409).send({ msg: 'That username is already taken' });
    return;
  }

  setAuthCookie(req, res, user.token);
  res.status(201).send(publicUser(user));
});

apiRouter.post('/auth/login', async (req, res) => {
  const { username, password } = req.body ?? {};
  if (typeof username !== 'string' || typeof password !== 'string' || !username.trim() || !password) {
    res.status(400).send({ msg: 'Username and password are required' });
    return;
  }

  const user = findUser('username', username.trim());
  if (user && (await bcrypt.compare(password, user.passwordHash))) {
    user.token = uuid.v4();
    setAuthCookie(req, res, user.token);
    res.send(publicUser(user));
    return;
  }

  res.status(401).send({ msg: 'Incorrect username or password' });
});

apiRouter.delete('/auth/logout', (req, res) => {
  const user = findUser('token', req.cookies[authCookieName]);
  if (user) {
    delete user.token;
  }
  res.clearCookie(authCookieName, cookieOptions(req));
  res.status(204).end();
});

const verifyAuth = (req, res, next) => {
  const user = findUser('token', req.cookies[authCookieName]);
  if (user) {
    req.user = user;
    next();
  } else {
    res.status(401).send({ msg: 'Unauthorized' });
  }
};

apiRouter.get('/auth/me', verifyAuth, (req, res) => {
  res.send(publicUser(req.user));
});

apiRouter.get('/game', verifyAuth, (req, res) => {
  const game = getSavedGame(req.user.username);
  if (!game) {
    res.status(404).send({ msg: 'No saved game' });
    return;
  }
  res.send(game);
});

apiRouter.put('/game', verifyAuth, (req, res) => {
  const { game, error } = validateGame(req.body);
  if (error) {
    res.status(400).send({ msg: error });
    return;
  }

  if (findResult(game.gameId)) {
    res.status(409).send({ msg: 'That game is already finished' });
    return;
  }

  res.send(saveGame(req.user.username, game));
});

apiRouter.delete('/game', verifyAuth, (req, res) => {
  deleteSavedGame(req.user.username);
  res.status(204).end();
});

apiRouter.post('/results', verifyAuth, (req, res) => {
  const { result, error } = validateResult(req.body);
  if (error) {
    res.status(400).send({ msg: error });
    return;
  }

  const existing = findResult(result.id);
  if (existing) {
    if (existing.userName !== req.user.username) {
      res.status(409).send({ msg: 'That game id is already in use' });
      return;
    }
    res.send(existing);
    return;
  }

  const saved = addResult(req.user.username, result);
  const current = getSavedGame(req.user.username);
  if (current && current.gameId === saved.id) {
    deleteSavedGame(req.user.username);
  }
  res.status(201).send(saved);
});

apiRouter.get('/results', verifyAuth, (req, res) => {
  res.send(getResults(req.user.username));
});

apiRouter.get('/preferences', verifyAuth, (req, res) => {
  res.send(getPreferences(req.user.username));
});

apiRouter.put('/preferences', verifyAuth, (req, res) => {
  const { changes, error } = validatePreferences(req.body);
  if (error) {
    res.status(400).send({ msg: error });
    return;
  }
  res.send(updatePreferences(req.user.username, changes));
});

apiRouter.get('/scoreboard', (_req, res) => {
  res.send(getScoreboard());
});

apiRouter.use((_req, res) => {
  res.status(404).send({ msg: 'Not found' });
});

app.use((_req, res) => {
  res.sendFile('index.html', { root: 'public' });
});

app.use((err, _req, res, _next) => {
  const status = err.status && err.status < 500 ? err.status : 500;
  res.status(status).send({ msg: status < 500 ? err.message : 'Internal server error' });
});

function validateCredentials(username, password) {
  if (typeof username !== 'string' || !username.trim()) {
    return 'Username is required';
  }
  if (username.trim().length > 30) {
    return 'Username must be 30 characters or fewer';
  }
  if (typeof password !== 'string' || !password) {
    return 'Password is required';
  }
  if (password.length < 6) {
    return 'Password must be at least 6 characters';
  }
  return null;
}

function publicUser(user) {
  return { username: user.username };
}

function findUser(field, value) {
  if (typeof value !== 'string' || !value) return undefined;
  if (field === 'username') {
    return users.find((user) => user.username.toLowerCase() === value.toLowerCase());
  }
  return users.find((user) => user[field] === value);
}

async function createUser(username, password) {
  const passwordHash = await bcrypt.hash(password, 10);
  if (findUser('username', username)) {
    return null;
  }

  const user = {
    username,
    passwordHash,
    token: uuid.v4(),
  };
  users.push(user);
  return user;
}

function validateGame(body) {
  const { gameId, mode, difficulty, moves } = body ?? {};
  if (typeof gameId !== 'string' || !gameId || gameId.length > 100) {
    return { error: 'A valid game id is required' };
  }
  if (!modes.includes(mode)) {
    return { error: 'Mode must be friend or computer' };
  }
  if (!difficulties.includes(difficulty)) {
    return { error: 'Difficulty must be Easy, Medium or Hard' };
  }
  if (!Array.isArray(moves) || moves.length === 0 || moves.length > 1000) {
    return { error: 'Moves must be a list of 1 to 1000 moves' };
  }
  if (!moves.every((move) => typeof move === 'string' && move.length > 0 && move.length <= 10)) {
    return { error: 'Each move must be a short text value' };
  }
  return { game: { gameId, mode, difficulty, moves } };
}

function validateResult(body) {
  const { id, mode, difficulty, winner, reason, moveCount } = body ?? {};
  if (typeof id !== 'string' || !id || id.length > 100) {
    return { error: 'A valid game id is required' };
  }
  if (!modes.includes(mode)) {
    return { error: 'Mode must be friend or computer' };
  }
  if (mode === 'computer' && !difficulties.includes(difficulty)) {
    return { error: 'Difficulty must be Easy, Medium or Hard' };
  }
  if (winner !== null && winner !== 'White' && winner !== 'Black') {
    return { error: 'Winner must be White, Black or null' };
  }
  if (typeof reason !== 'string' || !reason || reason.length > 50) {
    return { error: 'A reason is required' };
  }
  if (!Number.isInteger(moveCount) || moveCount < 0 || moveCount > 1000) {
    return { error: 'Move count must be a whole number from 0 to 1000' };
  }
  return {
    result: {
      id,
      mode,
      difficulty: mode === 'computer' ? difficulty : null,
      winner,
      reason,
      moveCount,
    },
  };
}

function validatePreferences(body) {
  const { mode, difficulty } = body ?? {};
  const changes = {};
  if (mode !== undefined) {
    if (!modes.includes(mode)) {
      return { error: 'Mode must be friend or computer' };
    }
    changes.mode = mode;
  }
  if (difficulty !== undefined) {
    if (!difficulties.includes(difficulty)) {
      return { error: 'Difficulty must be Easy, Medium or Hard' };
    }
    changes.difficulty = difficulty;
  }
  if (Object.keys(changes).length === 0) {
    return { error: 'Provide a mode or difficulty' };
  }
  return { changes };
}

function getOutcome(mode, winner) {
  if (mode !== 'computer') return null;
  if (winner === null) return 'draw';
  return winner === 'White' ? 'win' : 'loss';
}

function getSavedGame(username) {
  return savedGames.find((game) => game.username === username);
}

function saveGame(username, game) {
  deleteSavedGame(username);
  const saved = { username, ...game, savedAt: new Date().toISOString() };
  savedGames.push(saved);
  return saved;
}

function deleteSavedGame(username) {
  savedGames = savedGames.filter((game) => game.username !== username);
}

function findResult(id) {
  return results.find((result) => result.id === id);
}

function addResult(username, result) {
  const saved = {
    ...result,
    userName: username,
    outcome: getOutcome(result.mode, result.winner),
    completedAt: new Date().toISOString(),
  };
  results.push(saved);
  return saved;
}

function getResults(username) {
  return results.filter((result) => result.userName === username);
}

function getPreferences(username) {
  const saved = preferences.find((entry) => entry.username === username);
  return saved ? { mode: saved.mode, difficulty: saved.difficulty } : { ...defaultPreferences };
}

function updatePreferences(username, changes) {
  const updated = { username, ...getPreferences(username), ...changes };
  preferences = preferences.filter((entry) => entry.username !== username);
  preferences.push(updated);
  return { mode: updated.mode, difficulty: updated.difficulty };
}

function getScoreboard() {
  const rows = users.map((user) => {
    const own = getResults(user.username);
    return {
      userName: user.username,
      completed: own.length,
      wins: own.filter((result) => result.outcome === 'win').length,
      losses: own.filter((result) => result.outcome === 'loss').length,
      draws: own.filter((result) => result.outcome === 'draw').length,
    };
  });
  return rows.sort(
    (a, b) => b.wins - a.wins || a.losses - b.losses || a.userName.localeCompare(b.userName)
  );
}

function cookieOptions(req) {
  return {
    secure: req.secure,
    httpOnly: true,
    sameSite: 'strict',
  };
}

function setAuthCookie(req, res, authToken) {
  res.cookie(authCookieName, authToken, {
    ...cookieOptions(req),
    maxAge: 1000 * 60 * 60 * 24 * 365,
  });
}

database
  .connect()
  .then(() => {
    console.log('Connected to the database');
    app.listen(port, () => {
      console.log(`Listening on port ${port}`);
    });
  })
  .catch((error) => {
    console.log(`Unable to connect to the database (${error.name})`);
    process.exit(1);
  });
