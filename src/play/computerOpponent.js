export const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];

const ENGINE_URL = 'https://stockfish.online/api/s/v2.php';
const ENGINE_DEPTHS = { Medium: 5, Hard: 12 };
const REQUEST_TIMEOUT_MS = 8000;
const PAUSE_AFTER_FAILURE_MS = 60000;

let engineUnavailableUntil = 0;

function chooseRandomMove(game) {
  const moves = game.moves({ verbose: true });
  if (moves.length === 0) return null;
  const move = moves[Math.floor(Math.random() * moves.length)];
  return { from: move.from, to: move.to, promotion: move.promotion };
}

function parseEngineMove(game, bestmove) {
  if (typeof bestmove !== 'string') return null;
  const text = bestmove.split(' ')[1];
  const match = /^([a-h][1-8])([a-h][1-8])([qrbn])?$/.exec(text ?? '');
  if (!match) return null;

  const [, from, to, promotion] = match;
  const legal = game
    .moves({ verbose: true })
    .find((move) => move.from === from && move.to === to && move.promotion === promotion);
  return legal ? { from, to, promotion } : null;
}

async function askEngine(game, depth, signal) {
  const query = new URLSearchParams({ fen: game.fen(), depth: String(depth) });
  const response = await fetch(`${ENGINE_URL}?${query}`, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(REQUEST_TIMEOUT_MS)]),
  });
  if (!response.ok) throw new Error('Engine request failed');

  const data = await response.json();
  if (!data.success) throw new Error('Engine returned an error');

  const move = parseEngineMove(game, data.bestmove);
  if (!move) throw new Error('Engine returned an invalid move');
  return move;
}

export async function chooseComputerMove(game, difficulty, signal) {
  const depth = ENGINE_DEPTHS[difficulty];
  if (!depth) {
    const move = chooseRandomMove(game);
    return move && { ...move, fallback: false };
  }

  if (Date.now() >= engineUnavailableUntil) {
    try {
      const move = await askEngine(game, depth, signal);
      return { ...move, fallback: false };
    } catch {
      if (signal.aborted) return null;
      engineUnavailableUntil = Date.now() + PAUSE_AFTER_FAILURE_MS;
    }
  }

  const move = chooseRandomMove(game);
  return move && { ...move, fallback: true };
}
