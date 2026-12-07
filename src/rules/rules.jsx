import React from 'react';
import './rules.css';

export function Rules() {
  return (
    <main className="rules-page">
      <section className="rules">
        <p>Chess is played on an 8x8 board between two players, White and Black. Each player starts with 16 pieces: one king, one queen, two rooks, two bishops, two knights, and eight pawns.</p>
        <h2>How the pieces move</h2>
        <ul>
          <li><strong>King:</strong> Moves one square in any direction.</li>
          <li><strong>Queen:</strong> Moves any number of squares in a straight line, horizontally, vertically, or diagonally.</li>
          <li><strong>Rook:</strong> Moves any number of squares horizontally or vertically.</li>
          <li><strong>Bishop:</strong> Moves any number of squares diagonally.</li>
          <li><strong>Knight:</strong> Moves in an L-shape: two squares in one direction and then one square perpendicular.</li>
          <li><strong>Pawn:</strong> Moves forward one square, or two squares on its first move, and captures diagonally.</li>
        </ul>
        <h2>Winning the game</h2>
        <p>The goal is to checkmate the opponent's king, meaning the king is under attack and cannot escape capture. A game can also end in a draw through stalemate, agreement or repetition of moves.</p>
      </section>
    </main>
  );
}
