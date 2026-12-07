import React from 'react';
import { Chess } from 'chess.js';
import { ChessBoard } from './chessBoard';
import { PromotionChoice } from './promotionChoice';
import { MoveHistory } from './moveHistory';
import { ActivityFeed } from './activityFeed';
import { chooseComputerMove, DIFFICULTIES } from './computerOpponent';
import { getGameStatus, getResignResult, getResult } from './gameStatus';
import { addResult, buildGame, clearSavedGame, createGameId, getOutcome, loadPreferences, loadSavedGame, saveGame, updatePreferences } from '../storage';
import './play.css';

const COMPUTER_DELAY_MS = 700;

export function Play({ userName }) {
  const [saved] = React.useState(() => loadSavedGame(userName));
  const [preferences] = React.useState(() => loadPreferences(userName));
  const [game, setGame] = React.useState(() => (saved ? buildGame(saved.moves) : new Chess()));
  const [selectedSquare, setSelectedSquare] = React.useState(null);
  const [pendingPromotion, setPendingPromotion] = React.useState(null);
  const [result, setResult] = React.useState(null);
  const [confirming, setConfirming] = React.useState(null);
  const [mode, setMode] = React.useState(saved ? saved.mode : preferences.mode);
  const [difficulty, setDifficulty] = React.useState(saved ? saved.difficulty : preferences.difficulty);
  const [gameId, setGameId] = React.useState(() => (saved ? saved.gameId : createGameId()));
  const [resumed, setResumed] = React.useState(Boolean(saved));

  const status = getGameStatus(game, result, mode);
  const moves = game.history();
  const gameInProgress = moves.length > 0 && !result;
  const isComputerTurn = mode === 'computer' && game.turn() === 'b';
  const resignColor = mode === 'computer' ? 'w' : game.turn();
  const resignName = resignColor === 'w' ? 'White' : 'Black';

  const legalMoves = {};
  if (selectedSquare) {
    game.moves({ square: selectedSquare, verbose: true }).forEach((move) => {
      legalMoves[move.to] = move;
    });
  }

  function makeMove(from, to, promotion) {
    if (result) return;
    const next = new Chess();
    game.history().forEach((san) => next.move(san));
    next.move({ from, to, promotion });
    setGame(next);
    setSelectedSquare(null);
    setPendingPromotion(null);
    setResumed(false);
    setResult(getResult(next));
  }

  React.useEffect(() => {
    updatePreferences(userName, { mode });
  }, [userName, mode]);

  React.useEffect(() => {
    if (result) return;
    if (moves.length > 0) {
      saveGame(userName, { mode, difficulty, gameId, moves });
    } else {
      clearSavedGame(userName);
    }
  }, [userName, game, result, mode, difficulty]);

  React.useEffect(() => {
    if (!result) return;
    addResult({
      id: gameId,
      userName,
      mode,
      difficulty: mode === 'computer' ? difficulty : null,
      winner: result.winner,
      reason: result.reason,
      outcome: getOutcome(mode, result.winner),
      moveCount: moves.length,
      completedAt: new Date().toISOString(),
    });
    clearSavedGame(userName);
  }, [result]);

  React.useEffect(() => {
    if (mode !== 'computer' || result || game.turn() !== 'b') return;

    const timer = setTimeout(() => {
      const move = chooseComputerMove(game, difficulty);
      if (move) makeMove(move.from, move.to, move.promotion);
    }, COMPUTER_DELAY_MS);

    return () => clearTimeout(timer);
  }, [game, mode, result, difficulty]);

  function handleSquareClick(square, piece) {
    if (status.over || pendingPromotion || isComputerTurn) return;

    if (selectedSquare && square in legalMoves) {
      if (legalMoves[square].isPromotion()) {
        setPendingPromotion({ from: selectedSquare, to: square });
      } else {
        makeMove(selectedSquare, square);
      }
    } else if (piece && piece.color === game.turn() && square !== selectedSquare) {
      setSelectedSquare(square);
    } else {
      setSelectedSquare(null);
    }
  }

  function cancelPromotion() {
    setPendingPromotion(null);
    setSelectedSquare(null);
  }

  function resetGame() {
    setGame(new Chess());
    setSelectedSquare(null);
    setPendingPromotion(null);
    setResult(null);
    setConfirming(null);
    setResumed(false);
    setGameId(createGameId());
  }

  function chooseDifficulty(level) {
    setDifficulty(level);
    updatePreferences(userName, { difficulty: level });
  }

  function startGame(newMode) {
    if (newMode === 'computer') {
      setDifficulty(loadPreferences(userName).difficulty);
    }
    setMode(newMode);
    resetGame();
  }

  function requestStart(newMode) {
    if (gameInProgress) {
      setConfirming(newMode);
    } else {
      startGame(newMode);
    }
  }

  function requestRestart() {
    if (gameInProgress) {
      setConfirming('restart');
    } else {
      resetGame();
    }
  }

  function resign() {
    if (result) return;
    setResult(getResignResult(resignColor));
    setSelectedSquare(null);
    setPendingPromotion(null);
    setConfirming(null);
  }

  const confirmations = {
    restart: { text: 'Restart and abandon this game?', yes: 'Yes, restart', action: resetGame },
    resign: { text: `${resignName} resigns and loses the game?`, yes: 'Yes, resign', action: resign },
    friend: { text: 'Start a game with a friend and abandon this one?', yes: 'Yes, start', action: () => startGame('friend') },
    computer: { text: 'Start a game against the computer and abandon this one?', yes: 'Yes, start', action: () => startGame('computer') },
  };
  const confirmation = confirmations[confirming];

  return (
    <main className="play-page">
      <div className="game-modes d-flex flex-wrap justify-content-center gap-3">
        <button type="button" className={`btn${mode === 'friend' ? ' active-mode' : ''}`} aria-pressed={mode === 'friend'} onClick={() => requestStart('friend')}>Play with friend</button>
        <button type="button" className={`btn${mode === 'computer' ? ' active-mode' : ''}`} aria-pressed={mode === 'computer'} onClick={() => requestStart('computer')}>Play Computer</button>
      </div>
      {resumed && (
        <p className="mode-note small fst-italic">Resumed your unfinished game from this browser.</p>
      )}
      {mode === 'friend' && (
        <p className="mode-note small fst-italic">Two players share this device and take turns, or one person can play both sides.</p>
      )}
      {mode === 'computer' && (
        <div className="difficulty d-flex flex-column align-items-center gap-2">
          <div className="d-flex flex-wrap justify-content-center align-items-center gap-3" role="group" aria-label="Computer difficulty">
            <span>Difficulty:</span>
            {DIFFICULTIES.map((level) => (
              <button key={level} type="button" className={`btn${difficulty === level ? ' active-mode' : ''}`} aria-pressed={difficulty === level} onClick={() => chooseDifficulty(level)}>
                {level}
              </button>
            ))}
          </div>
          <p className="small fst-italic">Difficulty is mocked for now: Easy, Medium and Hard all play a random legal move. A real chess engine will be connected later.</p>
        </div>
      )}
      <div className="game-status" aria-live="polite">
        <p className="turn">{status.turnText}</p>
        {status.message && <p className="message">{status.message}</p>}
      </div>
      <div className="game-controls d-flex flex-column align-items-center gap-2">
        {confirmation && (
          <div className="d-flex flex-wrap justify-content-center align-items-center gap-3">
            <span>{confirmation.text}</span>
            <button type="button" className="btn" onClick={confirmation.action}>{confirmation.yes}</button>
            <button type="button" className="btn" onClick={() => setConfirming(null)}>Cancel</button>
          </div>
        )}
        {!confirmation && result && (
          <button type="button" className="btn" onClick={resetGame}>New Game</button>
        )}
        {!confirmation && !result && (
          <div className="d-flex flex-wrap justify-content-center gap-3">
            <button type="button" className="btn" onClick={requestRestart}>Restart Game</button>
            <button type="button" className="btn" onClick={() => setConfirming('resign')}>Resign as {resignName}</button>
          </div>
        )}
        {!result && (
          <p className="small fst-italic">Restarting abandons the game without counting it as completed. Only checkmate, a draw or resignation completes a game.</p>
        )}
      </div>
      {pendingPromotion && (
        <PromotionChoice onChoose={(type) => makeMove(pendingPromotion.from, pendingPromotion.to, type)} onCancel={cancelPromotion} />
      )}
      <div className="game-area d-flex flex-wrap justify-content-center align-items-start gap-4">
        <div className="board">
          <ChessBoard board={game.board()} selectedSquare={selectedSquare} legalMoves={legalMoves} onSquareClick={handleSquareClick} />
        </div>
        <MoveHistory moves={moves} />
      </div>
      <ActivityFeed />
    </main>
  );
}
