import React from 'react';
import { AuthState } from './authState';
import { Authenticated } from './authenticated';
import { Unauthenticated } from './unauthenticated';

export function Home({ userName, authState, onAuthChange }) {
  return (
    <main>
      <p>Welcome to 6D Chess! Play a game, check the scoreboard or review the rules using the links above.</p>
      {authState === AuthState.Unknown && <p>Checking your session...</p>}
      {authState === AuthState.Authenticated && (
        <Authenticated userName={userName} onLogout={() => onAuthChange('', AuthState.Unauthenticated)} />
      )}
      {authState === AuthState.Unauthenticated && (
        <Unauthenticated onLogin={(loginUserName) => onAuthChange(loginUserName, AuthState.Authenticated)} />
      )}
      <div className="pieces">
        <img src="/queen.png" alt="White queen chess piece" />
        <img src="/pawn.png" alt="Black pawn chess piece" />
        <img src="/knight.png" alt="White knight chess piece" />
        <img src="/king.png" alt="Black king chess piece" />
        <img src="/rook.png" alt="White rook chess piece" />
        <img src="/queen.png" alt="White queen chess piece" />
        <img src="/pawn.png" alt="Black pawn chess piece" />
        <img src="/knight.png" alt="White knight chess piece" />
        <img src="/bishop.png" alt="Black bishop chess piece" />
      </div>
    </main>
  );
}
