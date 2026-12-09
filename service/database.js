const { MongoClient } = require('mongodb');

let client;
let db;

async function connect() {
  const config = require('./dbConfig.json');
  const userName = encodeURIComponent(config.userName);
  const password = encodeURIComponent(config.password);
  const url = `mongodb+srv://${userName}:${password}@${config.hostname}`;

  client = new MongoClient(url, { serverSelectionTimeoutMS: 10000 });
  await client.connect();
  db = client.db('startup');
  await db.command({ ping: 1 });
  await db.collection('users').createIndex({ usernameKey: 1 }, { unique: true });
  await db.collection('savedGames').createIndex({ usernameKey: 1 }, { unique: true });
  await db.collection('results').createIndex({ id: 1 }, { unique: true });
  await db.collection('results').createIndex({ usernameKey: 1 });
  await db.collection('preferences').createIndex({ usernameKey: 1 }, { unique: true });
}

function collection(name) {
  return db.collection(name);
}

function getUser(username) {
  return collection('users').findOne({ usernameKey: username.toLowerCase() });
}

async function getUserByToken(token) {
  if (typeof token !== 'string' || !token) return null;
  return collection('users').findOne({ token });
}

async function addUser(user) {
  await collection('users').insertOne(user);
}

async function setUserToken(usernameKey, token) {
  await collection('users').updateOne({ usernameKey }, { $set: { token } });
}

async function removeUserToken(token) {
  if (typeof token !== 'string' || !token) return;
  await collection('users').updateOne({ token }, { $unset: { token: 1 } });
}

const hidden = { projection: { _id: 0, usernameKey: 0 } };

async function retryOnDuplicate(operation) {
  try {
    return await operation();
  } catch (error) {
    if (error.code !== 11000) throw error;
    return operation();
  }
}

function getSavedGame(usernameKey) {
  return collection('savedGames').findOne({ usernameKey }, hidden);
}

function findResult(id) {
  return collection('results').findOne({ id }, { projection: { _id: 0 } });
}

async function saveGame(usernameKey, username, game) {
  if (await findResult(game.gameId)) return null;

  const saved = { username, ...game, savedAt: new Date().toISOString() };
  await retryOnDuplicate(() =>
    collection('savedGames').updateOne({ usernameKey }, { $set: saved }, { upsert: true })
  );

  if (await findResult(game.gameId)) {
    await deleteSavedGame(usernameKey, game.gameId);
    return null;
  }
  return saved;
}

async function deleteSavedGame(usernameKey, gameId) {
  const filter = gameId === undefined ? { usernameKey } : { usernameKey, gameId };
  await collection('savedGames').deleteOne(filter);
}

async function addResult(result) {
  try {
    await collection('results').insertOne({ ...result });
    return { result, created: true };
  } catch (error) {
    if (error.code !== 11000) throw error;
    return { result: await findResult(result.id), created: false };
  }
}

function getResults(usernameKey) {
  return collection('results')
    .find({ usernameKey }, { projection: { _id: 0 }, sort: { completedAt: 1 } })
    .toArray();
}

function getPreferences(usernameKey) {
  return collection('preferences').findOne({ usernameKey }, hidden);
}

async function updatePreferences(usernameKey, changes, defaults) {
  const missing = {};
  Object.keys(defaults).forEach((field) => {
    if (!(field in changes)) missing[field] = defaults[field];
  });

  await retryOnDuplicate(() =>
    collection('preferences').updateOne(
      { usernameKey },
      { $set: changes, $setOnInsert: missing },
      { upsert: true }
    )
  );
  return getPreferences(usernameKey);
}

function getRegisteredUsers() {
  return collection('users')
    .find({}, { projection: { _id: 0, username: 1, usernameKey: 1 } })
    .toArray();
}

function getAllOutcomes() {
  return collection('results')
    .find({}, { projection: { _id: 0, usernameKey: 1, outcome: 1 } })
    .toArray();
}

module.exports = {
  connect,
  getUser,
  getUserByToken,
  addUser,
  setUserToken,
  removeUserToken,
  getSavedGame,
  saveGame,
  deleteSavedGame,
  findResult,
  addResult,
  getResults,
  getPreferences,
  updatePreferences,
  getRegisteredUsers,
  getAllOutcomes,
  users: () => collection('users'),
  savedGames: () => collection('savedGames'),
  results: () => collection('results'),
  preferences: () => collection('preferences'),
};
