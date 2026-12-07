export function getGameStatus(game) {
  const turn = game.turn() === 'w' ? 'White' : 'Black';
  const other = game.turn() === 'w' ? 'Black' : 'White';

  if (game.isCheckmate()) {
    return { over: true, turnText: 'Game over', message: `Checkmate! ${other} wins.` };
  }
  if (game.isStalemate()) {
    return { over: true, turnText: 'Game over', message: 'Draw by stalemate.' };
  }
  if (game.isInsufficientMaterial()) {
    return { over: true, turnText: 'Game over', message: 'Draw by insufficient material.' };
  }
  if (game.isThreefoldRepetition()) {
    return { over: true, turnText: 'Game over', message: 'Draw by threefold repetition.' };
  }
  if (game.isDraw()) {
    return { over: true, turnText: 'Game over', message: 'Draw by the fifty-move rule.' };
  }
  if (game.inCheck()) {
    return { over: false, turnText: `${turn} to move`, message: `${turn} is in check.` };
  }
  return { over: false, turnText: `${turn} to move`, message: '' };
}
