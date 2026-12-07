import React from 'react';

export function MoveHistory({ moves }) {
  const rows = [];
  for (let i = 0; i < moves.length; i += 2) {
    rows.push({ number: i / 2 + 1, white: moves[i], black: moves[i + 1] });
  }

  return (
    <div className="move-history">
      <h2>Move history</h2>
      {rows.length === 0 ? (
        <p>No moves yet.</p>
      ) : (
        <ol>
          {rows.map((row) => (
            <li key={row.number}>
              <span className="move-number">{row.number}.</span>
              <span className="move">{row.white}</span>
              <span className="move">{row.black}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
