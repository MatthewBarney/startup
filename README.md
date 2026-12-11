# Chess 2.0

[My Notes](notes.md)

An online chess game where players can play chess against another player. The players can play against each other or a robot/ai. They can get ranked or points for games won and theres a public display that shows the different players ranking. When playing against the computer you can choose easy medium or hard mode.


### Elevator pitch

- Play a simple game of chess online.
- Challenge another player and move pieces in real time.
- Have fun with your friends or see how you compare playing against the computer.


### Design

![Design image](IMG_8275.jpeg)

- The player logs in and starts or joins a chess game.
- Players take turns moving pieces on the board.
- Moves update instantly for both players.
- The game ends when one player wins, loses, or draws.


### Key features

- Interactive chess board
- Player accounts and saved games
- Real time multiplayer games


### Technologies

I am going to use the required technologies in the following ways.

- **HTML** - Create the chess board and page structure
- **CSS** - Style the board and game interface
- **React** - Handle the game interface and piece movement
- **Service** - Handle game data between players
- **DB/Login** - Store users and game information, store scoreboard information
- **WebSocket** - Update chess moves in real time, API for playing against the computer?

## 🚀 Specification Deliverable

For this deliverable I did the following. I checked the box `[x]` and added a description for things I completed.

- [x] I completed the prerequisites for this deliverable (Git commit requirement)
- [x] Proper use of Markdown
- [x] A concise and compelling elevator pitch
- [x] Description of key features
- [x] Description of how you will use each technology including your 3rd party API and use of WebSocket
- [x] One or more rough sketches of your application. Images must be embedded in this file using Markdown image references.

## 🚀 AWS deliverable

For this deliverable I did the following. I checked the box `[x]` and added a description for things I completed.

- [x] **Rented EC2 server** - yes .
- [x] **Leased domain name** - yes my domain name is the6dchess.com.
- [x] **Server accessible** from my domain: [https://the6dchess.com](https://the6dchess.com) 

## 🚀 HTML deliverable

For this deliverable I did the following. I checked the box `[x]` and added a description for things I completed.

- [x] I completed the prerequisites for this deliverable (Simon deployed, GitHub link, Git commits)
- [x] **HTML pages** 
- [x] **Proper HTML element usage** 
- [x] **Links** 
- [x] **Text** 
- [x] **3rd party API placeholder** 
- [x] **Images** 
- [x] **Login placeholder** 
- [x] **DB data placeholder** 
- [x] **WebSocket placeholder**
      
## 🚀 CSS deliverable

For this deliverable I did the following. I checked the box `[x]` and added a description for things I completed.

- [x] I completed the prerequisites for this deliverable (Simon deployed, GitHub link, Git commits)
- [x] **Visually appealing colors and layout. No overflowing elements.** - I used a dark brown and gold chess theme on every page with a checkered background. I also centered and adjusted everything.
- [x] **Use of a CSS framework** - I used Bootstrap 5.3.3.
- [x] **All visual elements styled using CSS** - All styling is in stylesheets.
- [x] **Responsive to window resizing using flexbox and/or grid display** - The page body, main, the header, the chess-piece gallery and the Play buttons are all flexbox layouts that wrap onto new lines as the window narrows. A @media (max-width: 600px) query shrinks the title and resizes the piece images on small screens and the chessboard scales down to fit.
- [x] **Use of a imported font** - I imported Playfair Display (headings) and Work Sans (body text) from Google Fonts with @import in index.css.
- [x] **Use of different types of selectors including element, class, ID, and pseudo selectors** - yes.

## 🚀 React part 1: Routing deliverable

For this deliverable I did the following. I checked the box `[x]` and added a description for things I completed.

- [x] I completed the prerequisites for this deliverable (Simon deployed, GitHub link, Git commits)
- [x] **Bundled using Vite** - I configured Vite to build and bundle my React application for deployment to AWS.
- [x] **Components** - I converted my five HTML pages into individual React components while preserving their original content and CSS styling.
- [x] **Router** - I implemented React Router to navigate between Home, Play, Scoreboard, Rules, and Settings without reloading the website. It was cool to learn how these technologies worked and applied.

## 🚀 React part 2: Reactivity deliverable

For this deliverable I did the following. I checked the box `[x]` and added a description for things I completed.

- [x] I completed the prerequisites for this deliverable (Simon deployed, GitHub link, Git commits)
- [x] **All functionality implemented or mocked out** - I implemented interactive chess gameplay using chess.js, computer opponents, mock authentication, saved games, dynamic rankings, account settings, and simulated WebSocket activity.
- [x] **Hooks** - I used useState to manage authentication, gameplay, and user preferences, and useEffect to handle computer moves, localStorage persistence, and simulated multiplayer events.

## 🚀 Service deliverable

For this deliverable I did the following. I checked the box `[x]` and added a description for things I completed.

- [x] I completed the prerequisites for this deliverable (Simon deployed, GitHub link, Git commits)
- [x] **Node.js/Express HTTP service** - I created an Express backend running on port 4000.
- [x] **Static middleware for frontend** - I used Express static middleware to serve the bundled React application.
- [x] **Calls to third party endpoints** - I integrated the StockfishOnline API to generate computer moves for Medium and Hard difficulty.
- [x] **Backend service endpoints** - I created endpoints for authentication, saved games, results, preferences, and scoreboard data.
- [x] **Frontend calls service endpoints** - I used fetch to communicate between the React frontend and Express backend.
- [x] **Supports registration, login, logout, and restricted endpoint** - I implemented authentication using cookies and middleware to protect private endpoints.
- [x] **Uses BCrypt to hash passwords** - I used bcryptjs to hash passwords before storing them on the server.

## 🚀 DB deliverable

For this deliverable I did the following. I checked the box `[x]` and added a description for things I completed.

- [x] I completed the prerequisites for this deliverable (Simon deployed, GitHub link, Git commits)
- [x] **Stores data in MongoDB** - I used MongoDB to persist saved games, completed game results, user preferences, and the data used to generate the scoreboard.
- [x] **Stores credentials in MongoDB** - I stored usernames, bcrypt password hashes, and authentication tokens in MongoDB so accounts and sessions persist after server restarts.

## 🚀 WebSocket deliverable

For this deliverable I did the following. I checked the box `[x]` and added a description for things I completed.

- [x] I completed the prerequisites for this deliverable (Simon deployed, GitHub link, Git commits)
- [x] **Backend listens for WebSocket connection** - I implemented an authenticated WebSocket server using the ws package on my existing Express backend.
- [x] **Frontend makes WebSocket connection** - I connected the React frontend to the WebSocket server and implemented automatic reconnection and connection cleanup.
- [x] **Data sent over WebSocket connection** -  I broadcast real player-joined, game-started and game-completed events between connected users.
- [x] **WebSocket data displayed** - I created a live activity feed that displays the five most recent player activity events with timestamps and connection status.
- [x] **Application is fully functional** - I replaced all simulated functionality with real services and tested authentication, chess gameplay, database persistence and WebSocket communication.
