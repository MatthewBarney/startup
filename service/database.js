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

async function getUsernames() {
  const users = await collection('users').find({}, { projection: { username: 1, _id: 0 } }).toArray();
  return users.map((user) => user.username);
}

module.exports = {
  connect,
  getUser,
  getUserByToken,
  addUser,
  setUserToken,
  removeUserToken,
  getUsernames,
  users: () => collection('users'),
  savedGames: () => collection('savedGames'),
  results: () => collection('results'),
  preferences: () => collection('preferences'),
};
