import React from 'react';

export function Authenticated({ userName, onLogout }) {
  function logout() {
    localStorage.removeItem('userName');
    onLogout();
  }

  return (
    <div id="login" className="d-flex flex-column align-items-start gap-3">
      <p>Logged in as <strong>{userName}</strong>.</p>
      <p className="small fst-italic">Mock authentication: no real account exists. Your username is saved only in this browser.</p>
      <button type="button" className="btn" onClick={logout}>Logout</button>
    </div>
  );
}
