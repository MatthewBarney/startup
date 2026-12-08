import React from 'react';
import { loadScoreboard } from '../gameApi';
import './scoreboard.css';

export function Scoreboard() {
  const [rows, setRows] = React.useState(null);
  const [loadFailed, setLoadFailed] = React.useState(false);

  React.useEffect(() => {
    let ignore = false;
    loadScoreboard()
      .then((loaded) => {
        if (!ignore) setRows(loaded);
      })
      .catch(() => {
        if (!ignore) setLoadFailed(true);
      });
    return () => {
      ignore = true;
    };
  }, []);

  if (loadFailed) {
    return (
      <main className="scoreboard-page">
        <p role="alert" className="text-warning">Unable to load the scoreboard. The service may be unavailable.</p>
      </main>
    );
  }

  if (!rows) {
    return (
      <main className="scoreboard-page">
        <p>Loading the scoreboard...</p>
      </main>
    );
  }

  const noCompletedGames = rows.every((row) => row.wins + row.losses + row.draws === 0);

  return (
    <main className="scoreboard-page">
      {noCompletedGames && (
        <p>No games against the computer have been completed yet, so every registered player starts at zero. Finish a game against the computer to appear on the scoreboard.</p>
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
            <tr key={row.userName}>
              <td>{index + 1}</td>
              <td>{row.userName}</td>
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
