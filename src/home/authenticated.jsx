import React from 'react';
import { logoutUser } from '../auth';

export function Authenticated({ userName, onLogout }) {
  const [error, setError] = React.useState('');

  async function logout() {
    setError('');
    if (await logoutUser()) {
      onLogout();
    } else {
      setError('Unable to log out. Please try again.');
    }
  }

  return (
    <div id="login" className="d-flex flex-column align-items-start gap-3">
      <p>Logged in as <strong>{userName}</strong>.</p>
      {error && <p role="alert" className="text-warning">{error}</p>}
      <button type="button" className="btn" onClick={logout}>Logout</button>
    </div>
  );
}
