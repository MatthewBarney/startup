import React from 'react';
import { loadAccountData, savePreferences } from '../gameApi';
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
  const [account, setAccount] = React.useState(null);
  const [loadFailed, setLoadFailed] = React.useState(false);
  const [difficulty, setDifficulty] = React.useState('Medium');
  const [saved, setSaved] = React.useState(false);
  const [saveError, setSaveError] = React.useState(false);
  const [logoutError, setLogoutError] = React.useState('');

  React.useEffect(() => {
    let ignore = false;
    loadAccountData()
      .then((loaded) => {
        if (ignore) return;
        setAccount(loaded);
        setDifficulty(loaded.preferences.difficulty);
      })
      .catch(() => {
        if (!ignore) setLoadFailed(true);
      });
    return () => {
      ignore = true;
    };
  }, [userName]);

  async function changeDifficulty(event) {
    const level = event.target.value;
    setDifficulty(level);
    setSaved(false);
    setSaveError(false);
    try {
      if (await savePreferences({ difficulty: level })) {
        setSaved(true);
      } else {
        setSaveError(true);
      }
    } catch {
      setSaveError(true);
    }
  }

  async function logout() {
    setLogoutError('');
    if (await logoutUser()) {
      onLogout();
    } else {
      setLogoutError('Unable to log out. Please try again.');
    }
  }

  if (loadFailed) {
    return (
      <main className="settings-page">
        <p role="alert" className="text-warning">Unable to load your account information. The service may be unavailable.</p>
        <button type="button" className="btn" onClick={logout}>Logout</button>
        {logoutError && <span role="alert" className="text-warning">{logoutError}</span>}
      </main>
    );
  }

  if (!account) {
    return (
      <main className="settings-page">
        <p>Loading your account...</p>
      </main>
    );
  }

  const { stats, savedGame } = account;
  const counted = stats.wins + stats.losses + stats.draws;
  const winPercentage = counted > 0 ? `${Math.round((stats.wins / counted) * 100)}%` : 'No computer games yet';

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
            {saved ? 'Preference saved. ' : ''}
          </span>
          {saveError && <span role="alert" className="text-warning">Unable to save your preference. Please try again.</span>}
        </div>
        <button type="button" className="btn" onClick={logout}>Logout</button>
        {logoutError && <span role="alert" className="text-warning">{logoutError}</span>}
      </section>
    </main>
  );
}
