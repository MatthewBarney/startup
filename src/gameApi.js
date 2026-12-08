import { DIFFICULTIES } from './play/computerOpponent';
import { buildGame } from './storage';

const MODES = ['friend', 'computer'];

let pendingWrites = Promise.resolve();

export function enqueueWrite(task) {
  const run = pendingWrites.then(task).catch(() => false);
  pendingWrites = run;
  return run;
}

async function request(method, path, body) {
  const options = { method, headers: {} };
  if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }
  return fetch(path, options);
}

function isPlayable(data) {
  const valid =
    data &&
    MODES.includes(data.mode) &&
    DIFFICULTIES.includes(data.difficulty) &&
    typeof data.gameId === 'string' &&
    Array.isArray(data.moves) &&
    data.moves.length > 0 &&
    data.moves.every((move) => typeof move === 'string');
  if (!valid) return false;

  try {
    return !buildGame(data.moves).isGameOver();
  } catch {
    return false;
  }
}

export function waitForPendingWrites() {
  return pendingWrites;
}

export async function loadPlayData() {
  await pendingWrites;
  const [gameResponse, preferencesResponse] = await Promise.all([
    request('GET', '/api/game'),
    request('GET', '/api/preferences'),
  ]);

  if (!preferencesResponse.ok || (!gameResponse.ok && gameResponse.status !== 404)) {
    throw new Error('Unable to load game data');
  }

  const preferences = await preferencesResponse.json();
  let saved = null;
  if (gameResponse.ok) {
    const data = await gameResponse.json();
    if (isPlayable(data)) {
      saved = { mode: data.mode, difficulty: data.difficulty, gameId: data.gameId, moves: data.moves };
    } else {
      await deleteSavedGame();
    }
  }
  return { saved, preferences };
}

export async function saveGame(savedGame) {
  const response = await request('PUT', '/api/game', savedGame);
  return response.ok || response.status === 409;
}

export async function deleteSavedGame() {
  const response = await request('DELETE', '/api/game');
  return response.ok;
}

export async function postResult(result) {
  const response = await request('POST', '/api/results', result);
  return response.ok;
}

export async function savePreferences(changes) {
  const response = await request('PUT', '/api/preferences', changes);
  return response.ok;
}

export async function loadScoreboard() {
  await pendingWrites;
  const response = await request('GET', '/api/scoreboard');
  if (!response.ok) throw new Error('Unable to load the scoreboard');
  return response.json();
}

export async function loadAccountData() {
  await pendingWrites;
  const [resultsResponse, gameResponse, preferencesResponse] = await Promise.all([
    request('GET', '/api/results'),
    request('GET', '/api/game'),
    request('GET', '/api/preferences'),
  ]);

  if (!resultsResponse.ok || !preferencesResponse.ok || (!gameResponse.ok && gameResponse.status !== 404)) {
    throw new Error('Unable to load account data');
  }

  const results = await resultsResponse.json();
  return {
    stats: {
      completed: results.length,
      wins: results.filter((result) => result.outcome === 'win').length,
      losses: results.filter((result) => result.outcome === 'loss').length,
      draws: results.filter((result) => result.outcome === 'draw').length,
    },
    savedGame: gameResponse.ok ? await gameResponse.json() : null,
    preferences: await preferencesResponse.json(),
  };
}
