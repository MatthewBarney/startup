import React from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import './app.css';

export default function App() {
  return (
    <div className="body">
      <header className="d-flex flex-wrap justify-content-between align-items-center gap-3">
        <h1>6D Chess</h1>
        <a className="github-link btn" href="https://github.com/MatthewBarney/startup.git" target="_blank" rel="noopener noreferrer">View this project on GitHub</a>
      </header>
      <nav>
        <ul className="nav">
          <li className="nav-item"><a className="nav-link active" href="index.html">Home</a></li>
          <li className="nav-item"><a className="nav-link" href="play.html">Play</a></li>
          <li className="nav-item"><a className="nav-link" href="scoreboard.html">Scoreboard</a></li>
          <li className="nav-item"><a className="nav-link" href="rules.html">Rules</a></li>
          <li className="nav-item"><a className="nav-link" href="settings.html">Settings</a></li>
        </ul>
      </nav>
      <main>App components go here</main>
    </div>
  );
}
