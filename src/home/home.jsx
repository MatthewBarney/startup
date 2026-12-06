import React from 'react';

export function Home() {
  return (
    <main>
      <p>Welcome to 6D Chess! Play a game, check the scoreboard or review the rules using the links above.</p>
      <form id="login" className="d-flex flex-column align-items-start gap-3">
        <div>
          <label htmlFor="username" className="form-label">Username</label>
          <input type="text" id="username" name="username" className="form-control" placeholder="Your name" />
        </div>
        <div>
          <label htmlFor="password" className="form-label">Password</label>
          <input type="password" id="password" name="password" className="form-control" placeholder="Password" />
        </div>
        <button type="submit" className="btn">Login</button>
      </form>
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
