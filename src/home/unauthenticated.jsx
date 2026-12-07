import React from 'react';

function getRegisteredUsers() {
  try {
    const users = JSON.parse(localStorage.getItem('registeredUsers'));
    return Array.isArray(users) ? users.filter((user) => typeof user === 'string') : [];
  } catch {
    return [];
  }
}

export function Unauthenticated({ onLogin }) {
  const [userName, setUserName] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [message, setMessage] = React.useState(null);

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

  function finishLogin(name) {
    localStorage.setItem('userName', name);
    setPassword('');
    onLogin(name);
  }

  function login(event) {
    event.preventDefault();
    const name = validate();
    if (!name) return;
    if (!getRegisteredUsers().includes(name)) {
      setMessage({ text: `No mock account named "${name}". Click Register to create one.`, error: true });
      return;
    }
    finishLogin(name);
  }

  function register() {
    const name = validate();
    if (!name) return;
    const users = getRegisteredUsers();
    if (users.includes(name)) {
      setMessage({ text: `The username "${name}" is already registered. Click Login instead.`, error: true });
      return;
    }
    localStorage.setItem('registeredUsers', JSON.stringify([...users, name]));
    finishLogin(name);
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
        <button type="submit" className="btn">Login</button>
        <button type="button" className="btn" onClick={register}>Register</button>
      </div>
      {message && <p role="alert" className={message.error ? 'text-warning' : 'text-info'}>{message.text}</p>}
      <p className="small fst-italic">Mock authentication: any password is accepted and passwords are never stored. Real accounts arrive with a future backend.</p>
    </form>
  );
}
