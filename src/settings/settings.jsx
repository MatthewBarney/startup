import React from 'react';
import { getUserStats, loadPreferences, loadSavedGame, updatePreferences } from '../storage';
import { logoutUser } from '../auth';
import { DIFFICULTIES } from '../play/computerOpponent';
import './settings.css';

function describeSavedGame(savedGame) {
  if (!savedGame) return 'None';
  const moveCount = savedGame.moves.length;
  const moveText = `${moveCount} ${moveCount === 1 ? 'move' : 'moves'}`;
  if (savedGame.mode === 'computer') {
    return `Computer game (${savedGame.difficulty}), ${moveText}`;
  }
  return `Local two-player game, ${moveText}`;
}

export function Settings({ userName, onLogout }) {
  const [stats] = React.useState(() => getUserStats(userName));
  const [savedGame] = React.useState(() => loadSavedGame(userName));
  const [difficulty, setDifficulty] = React.useState(() => loadPreferences(userName).difficulty);
  const [saved, setSaved] = React.useState(false);
  const [logoutError, setLogoutError] = React.useState('');

  const counted = stats.wins + stats.losses + stats.draws;
  const winPercentage = counted > 0 ? `${Math.round((stats.wins / counted) * 100)}%` : 'No computer games yet';

  function changeDifficulty(event) {
    const level = event.target.value;
    setDifficulty(level);
    updatePreferences(userName, { difficulty: level });
    setSaved(true);
  }

  async function logout() {
    setLogoutError('');
    if (await logoutUser()) {
      onLogout();
    } else {
      setLogoutError('Unable to log out. Please try again.');
    }
  }

  return (
    <main className="settings-page">
      <section className="account">
        <p>Your account information</p>
        <dl>
          <dt>Username</dt>
          <dd>{userName}</dd>
          <dt>Completed games</dt>
          <dd>{stats.completed}</dd>
          <dt>Wins</dt>
          <dd>{stats.wins}</dd>
          <dt>Losses</dt>
          <dd>{stats.losses}</dd>
          <dt>Draws</dt>
          <dd>{stats.draws}</dd>
          <dt>Win percentage</dt>
          <dd>{winPercentage}</dd>
          <dt>Saved game</dt>
          <dd>{describeSavedGame(savedGame)}</dd>
        </dl>
        <div className="preference">
          <label htmlFor="difficulty" className="form-label">Preferred computer difficulty</label>
          <select id="difficulty" className="form-select" value={difficulty} onChange={changeDifficulty}>
            {DIFFICULTIES.map((level) => (
              <option key={level} value={level}>{level}</option>
            ))}
          </select>
          <span className="small fst-italic" aria-live="polite">
            {saved ? 'Preference saved. ' : ''}Difficulty is mocked: every level currently plays random legal moves.
          </span>
        </div>
        <button type="button" className="btn" onClick={logout}>Logout</button>
        {logoutError && <span role="alert" className="text-warning">{logoutError}</span>}
        <span className="small fst-italic">Your game statistics and preferences are still stored only in this browser.</span>
      </section>
    </main>
  );
}
