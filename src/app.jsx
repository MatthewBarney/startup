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

export default function App() {
  const [userName, setUserName] = React.useState(localStorage.getItem('userName') || '');
  const [authState, setAuthState] = React.useState(userName ? AuthState.Authenticated : AuthState.Unauthenticated);
  const isAuthenticated = authState === AuthState.Authenticated;

  return (
    <BrowserRouter>
      <div className="body">
        <Header />
        <nav>
          <ul className="nav">
            <li className="nav-item"><NavLink className="nav-link" to="">Home</NavLink></li>
            {isAuthenticated && <li className="nav-item"><NavLink className="nav-link" to="play">Play</NavLink></li>}
            {isAuthenticated && <li className="nav-item"><NavLink className="nav-link" to="scoreboard">Scoreboard</NavLink></li>}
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
                onAuthChange={(newUserName, newAuthState) => {
                  setUserName(newUserName);
                  setAuthState(newAuthState);
                }}
              />
            }
            exact
          />
          <Route path="/play" element={<ProtectedRoute isAuthenticated={isAuthenticated}><Play userName={userName} /></ProtectedRoute>} />
          <Route path="/scoreboard" element={<ProtectedRoute isAuthenticated={isAuthenticated}><Scoreboard /></ProtectedRoute>} />
          <Route path="/rules" element={<Rules />} />
          <Route path="/settings" element={<ProtectedRoute isAuthenticated={isAuthenticated}><Settings /></ProtectedRoute>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

function ProtectedRoute({ isAuthenticated, children }) {
  return isAuthenticated ? children : <Navigate to="/" replace />;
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
