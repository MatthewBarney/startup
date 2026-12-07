import { Chess } from 'chess.js';
import { DIFFICULTIES } from './play/computerOpponent';

const MODES = ['friend', 'computer'];
const DEFAULT_PREFERENCES = { mode: 'friend', difficulty: 'Medium' };

function readJson(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    return;
  }
}

function savedGameKey(userName) {
  return `savedGame:${userName}`;
}

function preferencesKey(userName) {
  return `preferences:${userName}`;
}

export function createGameId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function buildGame(moves) {
  const game = new Chess();
  moves.forEach((san) => game.move(san));
  return game;
}

export function loadPreferences(userName) {
  const data = readJson(preferencesKey(userName));
  return {
    mode: data && MODES.includes(data.mode) ? data.mode : DEFAULT_PREFERENCES.mode,
    difficulty: data && DIFFICULTIES.includes(data.difficulty) ? data.difficulty : DEFAULT_PREFERENCES.difficulty,
  };
}

export function savePreferences(userName, preferences) {
  writeJson(preferencesKey(userName), preferences);
}

export function updatePreferences(userName, changes) {
  savePreferences(userName, { ...loadPreferences(userName), ...changes });
}

export function loadSavedGame(userName) {
  const data = readJson(savedGameKey(userName));
  if (!data) {
    clearSavedGame(userName);
    return null;
  }

  const valid =
    MODES.includes(data.mode) &&
    DIFFICULTIES.includes(data.difficulty) &&
    typeof data.gameId === 'string' &&
    Array.isArray(data.moves) &&
    data.moves.length > 0 &&
    data.moves.every((move) => typeof move === 'string');

  if (valid) {
    try {
      if (!buildGame(data.moves).isGameOver()) {
        return { mode: data.mode, difficulty: data.difficulty, gameId: data.gameId, moves: data.moves };
      }
    } catch {
      clearSavedGame(userName);
      return null;
    }
  }
  clearSavedGame(userName);
  return null;
}

export function saveGame(userName, savedGame) {
  writeJson(savedGameKey(userName), { ...savedGame, savedAt: new Date().toISOString() });
}

export function clearSavedGame(userName) {
  try {
    localStorage.removeItem(savedGameKey(userName));
  } catch {
    return;
  }
}

export function loadResults() {
  const data = readJson('gameResults');
  if (!Array.isArray(data)) return [];
  return data.filter((result) => result && typeof result.id === 'string' && typeof result.userName === 'string');
}

export function addResult(result) {
  const results = loadResults();
  if (results.some((existing) => existing.id === result.id)) return false;
  writeJson('gameResults', [...results, result]);
  return true;
}

export function getOutcome(mode, winner) {
  if (mode !== 'computer') return null;
  if (winner === null) return 'draw';
  return winner === 'White' ? 'win' : 'loss';
}

export function getUserStats(userName) {
  const results = loadResults().filter((result) => result.userName === userName);
  return {
    completed: results.length,
    wins: results.filter((result) => result.outcome === 'win').length,
    losses: results.filter((result) => result.outcome === 'loss').length,
    draws: results.filter((result) => result.outcome === 'draw').length,
  };
}

export function getRegisteredUsers() {
  const users = readJson('registeredUsers');
  return Array.isArray(users) ? users.filter((user) => typeof user === 'string') : [];
}

export function getPlayerTotals() {
  const seen = new Set();
  const totals = {};
  getRegisteredUsers().forEach((userName) => {
    totals[userName] = { userName, wins: 0, losses: 0, draws: 0 };
  });
  loadResults().forEach((result) => {
    if (seen.has(result.id) || !result.outcome) return;
    seen.add(result.id);
    if (!totals[result.userName]) {
      totals[result.userName] = { userName: result.userName, wins: 0, losses: 0, draws: 0 };
    }
    if (result.outcome === 'win') totals[result.userName].wins += 1;
    if (result.outcome === 'loss') totals[result.userName].losses += 1;
    if (result.outcome === 'draw') totals[result.userName].draws += 1;
  });
  return Object.values(totals);
}
