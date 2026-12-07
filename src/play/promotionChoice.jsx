import React from 'react';

const CHOICES = [
  { type: 'q', label: 'Queen', symbol: '♕' },
  { type: 'r', label: 'Rook', symbol: '♖' },
  { type: 'b', label: 'Bishop', symbol: '♗' },
  { type: 'n', label: 'Knight', symbol: '♘' },
];

export function PromotionChoice({ onChoose, onCancel }) {
  return (
    <div className="promotion d-flex flex-wrap justify-content-center align-items-center gap-3">
      <span>Promote pawn to:</span>
      {CHOICES.map((choice) => (
        <button key={choice.type} type="button" className="btn" onClick={() => onChoose(choice.type)}>
          {choice.symbol}{'︎'} {choice.label}
        </button>
      ))}
      <button type="button" className="btn" onClick={onCancel}>Cancel</button>
    </div>
  );
}
