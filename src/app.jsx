import React from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import './app.css';
import { BrowserRouter, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { Home } from './home/home';
import { Play } from './play/play';
import { Scoreboard } from './scoreboard/scoreboard';
import { Rules } from './rules/rules';
import { Settings } from './settings/settings';

export default function App() {
  return (
    <BrowserRouter>
      <div className="body">
        <Header />
        <nav>
          <ul className="nav">
            <li className="nav-item"><NavLink className="nav-link" to="">Home</NavLink></li>
            <li className="nav-item"><NavLink className="nav-link" to="play">Play</NavLink></li>
            <li className="nav-item"><NavLink className="nav-link" to="scoreboard">Scoreboard</NavLink></li>
            <li className="nav-item"><NavLink className="nav-link" to="rules">Rules</NavLink></li>
            <li className="nav-item"><NavLink className="nav-link" to="settings">Settings</NavLink></li>
          </ul>
        </nav>
        <Routes>
          <Route path="/" element={<Home />} exact />
          <Route path="/play" element={<Play />} />
          <Route path="/scoreboard" element={<Scoreboard />} />
          <Route path="/rules" element={<Rules />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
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
