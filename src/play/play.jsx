import React from 'react';
import { Chess } from 'chess.js';
import { ChessBoard } from './chessBoard';
import { PromotionChoice } from './promotionChoice';
import { getGameStatus } from './gameStatus';
import './play.css';

export function Play() {
  const [game, setGame] = React.useState(() => new Chess());
  const [selectedSquare, setSelectedSquare] = React.useState(null);
  const [pendingPromotion, setPendingPromotion] = React.useState(null);

  const status = getGameStatus(game);

  const legalMoves = {};
  if (selectedSquare) {
    game.moves({ square: selectedSquare, verbose: true }).forEach((move) => {
      legalMoves[move.to] = move;
    });
  }

  function makeMove(from, to, promotion) {
    const next = new Chess();
    game.history().forEach((san) => next.move(san));
    next.move({ from, to, promotion });
    setGame(next);
    setSelectedSquare(null);
    setPendingPromotion(null);
  }

  function handleSquareClick(square, piece) {
    if (status.over || pendingPromotion) return;

    if (selectedSquare && square in legalMoves) {
      if (legalMoves[square].isPromotion()) {
        setPendingPromotion({ from: selectedSquare, to: square });
      } else {
        makeMove(selectedSquare, square);
      }
    } else if (piece && piece.color === game.turn() && square !== selectedSquare) {
      setSelectedSquare(square);
    } else {
      setSelectedSquare(null);
    }
  }

  function cancelPromotion() {
    setPendingPromotion(null);
    setSelectedSquare(null);
  }

  return (
    <main className="play-page">
      <div className="game-modes d-flex flex-wrap justify-content-center gap-3">
        <button type="button" className="btn">Play with friend</button>
        <button type="button" className="btn">Play Computer</button>
      </div>
      <div className="game-status" aria-live="polite">
        <p className="turn">{status.turnText}</p>
        {status.message && <p className="message">{status.message}</p>}
      </div>
      {pendingPromotion && (
        <PromotionChoice onChoose={(type) => makeMove(pendingPromotion.from, pendingPromotion.to, type)} onCancel={cancelPromotion} />
      )}
      <div className="board">
        <ChessBoard board={game.board()} selectedSquare={selectedSquare} legalMoves={legalMoves} onSquareClick={handleSquareClick} />
      </div>
    </main>
  );
}
