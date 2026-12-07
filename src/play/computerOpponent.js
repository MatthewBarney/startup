export const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];

export function chooseComputerMove(game, difficulty) {
  const moves = game.moves({ verbose: true });
  if (moves.length === 0) return null;
  const move = moves[Math.floor(Math.random() * moves.length)];
  return { from: move.from, to: move.to, promotion: move.promotion };
}
