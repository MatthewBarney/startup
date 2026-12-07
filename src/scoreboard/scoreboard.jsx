import React from 'react';
import { getPlayerTotals } from '../storage';
import './scoreboard.css';

function buildRows(totals) {
  return totals
    .map((total) => ({
      key: total.userName,
      name: total.userName,
      wins: total.wins,
      losses: total.losses,
      draws: total.draws,
    }))
    .sort((a, b) => b.wins - a.wins || a.losses - b.losses || a.name.localeCompare(b.name));
}

export function Scoreboard() {
  const [totals, setTotals] = React.useState(() => getPlayerTotals());

  React.useEffect(() => {
    function refresh() {
      setTotals(getPlayerTotals());
    }

    window.addEventListener('storage', refresh);
    return () => window.removeEventListener('storage', refresh);
  }, []);

  const rows = buildRows(totals);
  const noCompletedGames = rows.every((row) => row.wins + row.losses + row.draws === 0);

  return (
    <main className="scoreboard-page">
      {noCompletedGames && (
        <p>No completed games have been recorded in this browser yet, so every registered player starts at zero. Finish a game against the computer to appear on the scoreboard.</p>
      )}
      <table className="scores">
        <thead>
          <tr>
            <th>Rank</th>
            <th>Name</th>
            <th>Wins</th>
            <th>Losses</th>
            <th>Draws</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={row.key}>
              <td>{index + 1}</td>
              <td>{row.name}</td>
              <td>{row.wins}</td>
              <td>{row.losses}</td>
              <td>{row.draws}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="small fst-italic">
        Ranked by most wins, then fewest losses, then name. Only completed games against the computer count, with you playing White. Local two-player games, restarted games and abandoned games are not counted.
      </p>
    </main>
  );
}
