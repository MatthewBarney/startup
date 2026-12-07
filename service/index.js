const cookieParser = require('cookie-parser');
const bcrypt = require('bcryptjs');
const express = require('express');
const uuid = require('uuid');
const app = express();

const authCookieName = 'token';

let users = [];

const port = process.argv.length > 2 ? process.argv[2] : 4000;

app.set('trust proxy', 1);

app.use(express.json());

app.use(cookieParser());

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

app.listen(port, () => {
  console.log(`Listening on port ${port}`);
});
