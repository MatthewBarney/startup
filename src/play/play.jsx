import React from 'react';
import { Chess } from 'chess.js';
import { ChessBoard } from './chessBoard';
import { PromotionChoice } from './promotionChoice';
import { MoveHistory } from './moveHistory';
import { getGameStatus, getResignResult, getResult } from './gameStatus';
import './play.css';

export function Play() {
  const [game, setGame] = React.useState(() => new Chess());
  const [selectedSquare, setSelectedSquare] = React.useState(null);
  const [pendingPromotion, setPendingPromotion] = React.useState(null);
  const [result, setResult] = React.useState(null);
  const [confirming, setConfirming] = React.useState(null);

  const status = getGameStatus(game, result);
  const moves = game.history();
  const turnName = game.turn() === 'w' ? 'White' : 'Black';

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
    setResult(getResult(next));
  }

  function handleSquareClick(square, piece) {
    if (status.over || pendingPromotion) return;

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
  }

  function requestRestart() {
    if (moves.length === 0) {
      resetGame();
    } else {
      setConfirming('restart');
    }
  }

  function resign() {
    if (result) return;
    setResult(getResignResult(game));
    setSelectedSquare(null);
    setPendingPromotion(null);
    setConfirming(null);
  }

  return (
    <main className="play-page">
      <div className="game-modes d-flex flex-wrap justify-content-center gap-3">
        <button type="button" className="btn">Play with friend</button>
        <button type="button" className="btn">Play Computer</button>
      </div>
      <div className="game-status" aria-live="polite">
        <p className="turn">{status.turnText}</p>
        {status.message && <p className="message">{status.message}</p>}
      </div>
      <div className="game-controls d-flex flex-column align-items-center gap-2">
        {confirming === 'restart' && (
          <div className="d-flex flex-wrap justify-content-center align-items-center gap-3">
            <span>Restart and abandon this game?</span>
            <button type="button" className="btn" onClick={resetGame}>Yes, restart</button>
            <button type="button" className="btn" onClick={() => setConfirming(null)}>Cancel</button>
          </div>
        )}
        {confirming === 'resign' && (
          <div className="d-flex flex-wrap justify-content-center align-items-center gap-3">
            <span>{turnName} resigns and loses the game?</span>
            <button type="button" className="btn" onClick={resign}>Yes, resign</button>
            <button type="button" className="btn" onClick={() => setConfirming(null)}>Cancel</button>
          </div>
        )}
        {!confirming && result && (
          <button type="button" className="btn" onClick={resetGame}>New Game</button>
        )}
        {!confirming && !result && (
          <div className="d-flex flex-wrap justify-content-center gap-3">
            <button type="button" className="btn" onClick={requestRestart}>Restart Game</button>
            <button type="button" className="btn" onClick={() => setConfirming('resign')}>Resign as {turnName}</button>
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
    </main>
  );
}
