import React from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import './app.css';
import { BrowserRouter, Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { Home } from './home/home';
import { Play } from './play/play';
import { Scoreboard } from './scoreboard/scoreboard';
import { Rules } from './rules/rules';
import { Settings } from './settings/settings';
import { AuthState } from './home/authState';
import { fetchCurrentUser } from './auth';

export default function App() {
  const [userName, setUserName] = React.useState('');
  const [authState, setAuthState] = React.useState(AuthState.Unknown);
  const isAuthenticated = authState === AuthState.Authenticated;

  React.useEffect(() => {
    let ignore = false;

    fetchCurrentUser().then((currentUser) => {
      if (ignore) return;
      if (currentUser) {
        setUserName(currentUser);
        setAuthState(AuthState.Authenticated);
      } else {
        setAuthState(AuthState.Unauthenticated);
      }
    });

    return () => {
      ignore = true;
    };
  }, []);

  function handleAuthChange(newUserName, newAuthState) {
    setUserName(newUserName);
    setAuthState(newAuthState);
  }

  return (
    <BrowserRouter>
      <div className="body">
        <Header />
        <nav>
          <ul className="nav">
            <li className="nav-item"><NavLink className="nav-link" to="">Home</NavLink></li>
            {isAuthenticated && <li className="nav-item"><NavLink className="nav-link" to="play">Play</NavLink></li>}
            <li className="nav-item"><NavLink className="nav-link" to="scoreboard">Scoreboard</NavLink></li>
            <li className="nav-item"><NavLink className="nav-link" to="rules">Rules</NavLink></li>
            {isAuthenticated && <li className="nav-item"><NavLink className="nav-link" to="settings">Settings</NavLink></li>}
          </ul>
        </nav>
        <Routes>
          <Route
            path="/"
            element={
              <Home
                userName={userName}
                authState={authState}
                onAuthChange={handleAuthChange}
              />
            }
            exact
          />
          <Route path="/play" element={<ProtectedRoute authState={authState}><Play userName={userName} /></ProtectedRoute>} />
          <Route path="/scoreboard" element={<Scoreboard />} />
          <Route path="/rules" element={<Rules />} />
          <Route path="/settings" element={<ProtectedRoute authState={authState}><Settings userName={userName} onLogout={() => handleAuthChange('', AuthState.Unauthenticated)} /></ProtectedRoute>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        <footer className="small">Matthew Barney</footer>
      </div>
    </BrowserRouter>
  );
}

function ProtectedRoute({ authState, children }) {
  if (authState === AuthState.Unknown) {
    return <main>Checking your session...</main>;
  }
  return authState === AuthState.Authenticated ? children : <Navigate to="/" replace />;
}

function NotFound() {
  return <main>404: Return to sender. Address unknown.</main>;
}


function Header() {
  const { pathname } = useLocation();
  const titles = {
    '/': '6D Chess',
    '/play': 'Play',
    '/scoreboard': 'Scoreboard',
    '/rules': 'Rules',
    '/settings': 'Settings',
  };
  return (
    <header className="d-flex flex-wrap justify-content-between align-items-center gap-3">
      <h1>{titles[pathname] || '6D Chess'}</h1>
      {pathname === '/' && (
        <a className="github-link btn" href="https://github.com/MatthewBarney/startup.git" target="_blank" rel="noopener noreferrer">View this project on GitHub</a>
      )}
    </header>
  );
}
