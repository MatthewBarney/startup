import React from 'react';

const SYMBOLS = {
  k: '♚',
  q: '♛',
  r: '♜',
  b: '♝',
  n: '♞',
  p: '♟',
};

const NAMES = {
  k: 'king',
  q: 'queen',
  r: 'rook',
  b: 'bishop',
  n: 'knight',
  p: 'pawn',
};

export function ChessSquare({ square, piece, isLight, isSelected, isTarget, isCapture, onSelect }) {
  const classes = ['chess-square', isLight ? 'light' : 'dark'];
  if (isSelected) classes.push('selected');
  if (isTarget) classes.push(isCapture ? 'capture' : 'target');

  const label = piece ? `${square} ${piece.color === 'w' ? 'white' : 'black'} ${NAMES[piece.type]}` : `${square} empty`;

  return (
    <button type="button" className={classes.join(' ')} aria-label={label} aria-pressed={isSelected} onClick={() => onSelect(square, piece)}>
      {piece && <span className={`piece ${piece.color === 'w' ? 'white-piece' : 'black-piece'}`}>{SYMBOLS[piece.type]}{'︎'}</span>}
    </button>
  );
}
