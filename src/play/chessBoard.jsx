import React from 'react';
import { ChessSquare } from './chessSquare';

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

export function ChessBoard({ board, selectedSquare, legalMoves, onSquareClick }) {
  return (
    <div className="chessboard" role="grid" aria-label="Chess board">
      {board.map((rank, rowIndex) =>
        rank.map((piece, colIndex) => {
          const square = `${FILES[colIndex]}${8 - rowIndex}`;
          return (
            <ChessSquare
              key={square}
              square={square}
              piece={piece}
              isLight={(rowIndex + colIndex) % 2 === 0}
              isSelected={square === selectedSquare}
              isTarget={square in legalMoves}
              isCapture={square in legalMoves && (legalMoves[square].isCapture() || legalMoves[square].isEnPassant())}
              onSelect={onSquareClick}
            />
          );
        })
      )}
    </div>
  );
}
