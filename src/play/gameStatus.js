export function getResult(game) {
  if (game.isCheckmate()) {
    const winner = game.turn() === 'w' ? 'Black' : 'White';
    return { winner, reason: 'checkmate', text: `Checkmate! ${winner} wins.` };
  }
  if (game.isStalemate()) {
    return { winner: null, reason: 'stalemate', text: 'Draw by stalemate.' };
  }
  if (game.isInsufficientMaterial()) {
    return { winner: null, reason: 'insufficient material', text: 'Draw by insufficient material.' };
  }
  if (game.isThreefoldRepetition()) {
    return { winner: null, reason: 'threefold repetition', text: 'Draw by threefold repetition.' };
  }
  if (game.isDraw()) {
    return { winner: null, reason: 'fifty-move rule', text: 'Draw by the fifty-move rule.' };
  }
  return null;
}

export function getResignResult(color) {
  const loser = color === 'w' ? 'White' : 'Black';
  const winner = loser === 'White' ? 'Black' : 'White';
  return { winner, reason: 'resignation', text: `${loser} resigned. ${winner} wins.` };
}

export function getGameStatus(game, result, mode) {
  if (result) {
    return { over: true, turnText: 'Game over', message: result.text };
  }
  const turn = game.turn() === 'w' ? 'White' : 'Black';
  let turnText = `${turn} to move`;
  if (mode === 'computer') {
    turnText = game.turn() === 'w' ? 'Your move (White)' : 'Computer (Black) is thinking...';
  }
  return {
    over: false,
    turnText,
    message: game.inCheck() ? `${turn} is in check.` : '',
  };
}
