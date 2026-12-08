import React from 'react';
import { sendAuthRequest } from '../auth';

export function Unauthenticated({ onLogin }) {
  const [userName, setUserName] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [message, setMessage] = React.useState(null);
  const [busy, setBusy] = React.useState(false);

  function validate() {
    const name = userName.trim();
    if (!name) {
      setMessage({ text: 'Please enter a username.', error: true });
      return null;
    }
    if (!password) {
      setMessage({ text: 'Please enter a password.', error: true });
      return null;
    }
    return name;
  }

  async function submit(path) {
    const name = validate();
    if (!name) return;
    setMessage(null);
    setBusy(true);
    const result = await sendAuthRequest(path, name, password);
    setBusy(false);
    if (result.error) {
      setMessage({ text: result.error, error: true });
      return;
    }
    setPassword('');
    onLogin(result.username);
  }

  function login(event) {
    event.preventDefault();
    submit('/api/auth/login');
  }

  function register() {
    submit('/api/auth/create');
  }

  return (
    <form id="login" className="d-flex flex-column align-items-start gap-3" onSubmit={login} noValidate>
      <div>
        <label htmlFor="username" className="form-label">Username</label>
        <input
          type="text"
          id="username"
          name="username"
          className="form-control"
          placeholder="Your name"
          autoComplete="username"
          value={userName}
          onChange={(e) => setUserName(e.target.value)}
        />
      </div>
      <div>
        <label htmlFor="password" className="form-label">Password</label>
        <input
          type="password"
          id="password"
          name="password"
          className="form-control"
          placeholder="Password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>
      <div className="d-flex gap-2">
        <button type="submit" className="btn" disabled={busy}>Login</button>
        <button type="button" className="btn" onClick={register} disabled={busy}>Register</button>
      </div>
      {message && <p role="alert" className={message.error ? 'text-warning' : 'text-info'}>{message.text}</p>}
    </form>
  );
}
