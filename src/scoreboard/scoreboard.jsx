import React from 'react';
import { getPlayerTotals } from '../storage';
import './scoreboard.css';

const DEMO_PLAYERS = [
  { name: 'Magnus Carlsen', wins: 42, losses: 3, draws: 0 },
  { name: 'Alice Johnson', wins: 37, losses: 8, draws: 0 },
  { name: 'Bob Smith', wins: 29, losses: 12, draws: 0 },
  { name: 'Carla Diaz', wins: 25, losses: 15, draws: 0 },
  { name: 'David Lee', wins: 18, losses: 20, draws: 0 },
];

function buildRows(totals) {
  const demoRows = DEMO_PLAYERS.map((player) => ({ key: `demo:${player.name}`, isDemo: true, ...player }));
  const playerRows = totals.map((total) => ({
    key: `user:${total.userName}`,
    isDemo: false,
    name: total.userName,
    wins: total.wins,
    losses: total.losses,
    draws: total.draws,
  }));
  return [...demoRows, ...playerRows].sort(
    (a, b) => b.wins - a.wins || a.losses - b.losses || a.name.localeCompare(b.name)
  );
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

  return (
    <main className="scoreboard-page">
      {totals.length === 0 && (
        <p>No completed games have been recorded in this browser yet. Finish a game against the computer to appear on the scoreboard.</p>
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
              <td>
                {row.name}
                {row.isDemo && <span className="demo-tag"> (demo)</span>}
              </td>
              <td>{row.wins}</td>
              <td>{row.losses}</td>
              <td>{row.draws}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="small fst-italic">
        Ranked by most wins, then fewest losses, then name. Only completed games against the computer count, with you playing White. Local two-player games, restarted games and abandoned games are not counted. Rows marked (demo) are sample data, not real players or games.
      </p>
    </main>
  );
}
