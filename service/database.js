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
}

function collection(name) {
  return db.collection(name);
}

module.exports = {
  connect,
  users: () => collection('users'),
  savedGames: () => collection('savedGames'),
  results: () => collection('results'),
  preferences: () => collection('preferences'),
};
