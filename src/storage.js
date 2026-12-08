import { Chess } from 'chess.js';

export function createGameId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function buildGame(moves) {
  const game = new Chess();
  moves.forEach((san) => game.move(san));
  return game;
}
