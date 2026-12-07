import React from 'react';
import { Chess } from 'chess.js';
import { ChessBoard } from './chessBoard';
import './play.css';

export function Play() {
  const [game] = React.useState(() => new Chess());
  const [selectedSquare, setSelectedSquare] = React.useState(null);

  function handleSquareClick(square, piece) {
    if (piece && square !== selectedSquare) {
      setSelectedSquare(square);
    } else {
      setSelectedSquare(null);
    }
  }

  return (
    <main className="play-page">
      <div className="game-modes d-flex flex-wrap justify-content-center gap-3">
        <button type="button" className="btn">Play with friend</button>
        <button type="button" className="btn">Play Computer</button>
      </div>
      <div className="board">
        <ChessBoard board={game.board()} selectedSquare={selectedSquare} onSquareClick={handleSquareClick} />
      </div>
    </main>
  );
}
