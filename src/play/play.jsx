import React from 'react';
import './play.css';

export function Play() {
  return (
    <main className="play-page">
      <div className="game-modes d-flex flex-wrap justify-content-center gap-3">
        <button type="button" className="btn">Play with friend</button>
        <button type="button" className="btn">Play Computer</button>
      </div>
      <div className="board">
        <img src="/chessboard.png" alt="Chess board in starting position" />
      </div>
    </main>
  );
}
