# 🎮 GameRoom

> Stop arguing. Start playing.

A real-time multiplayer web app where groups of friends swipe through game cards to decide what to play together — no more endless debates.

---

## How it works

1. One player **creates a room** and shares the 5-letter code with friends.
2. Everyone **joins the lobby** and waits for the host to start.
3. Each player **swipes through game cards** — swipe right to vote *Play*, left to *Pass*.
4. **Instant match**: if _everyone_ swipes right on the same game, it's chosen immediately.
5. **Timer fallback**: when the 90-second timer runs out, the game with the most votes wins.
6. A **results screen** shows the winner and full vote breakdown.
7. The host can start a new round whenever.

---

## Project Structure

```
gameChooserWebapp/
├── server/          Node.js + Express + Socket.IO backend
│   └── index.js
├── client/          React + Vite frontend
│   └── src/
│       ├── pages/
│       │   ├── HomePage.jsx    — Create / Join room
│       │   ├── LobbyPage.jsx   — Room lobby, player list
│       │   ├── GamePage.jsx    — Swipeable card stack + timer
│       │   └── ResultPage.jsx  — Winner + vote breakdown
│       ├── components/
│       │   └── SwipeCard.jsx   — Tinder-style swipe card
│       ├── App.jsx             — Root component, socket event hub
│       ├── socket.js           — Shared socket.io-client instance
│       └── index.css           — All styles (dark gaming aesthetic)
└── README.md
```

---

## Quick Start

### 1. Install dependencies

```bash
# Server
cd server && npm install

# Client
cd ../client && npm install
```

### 2. Start the backend (Terminal 1)

```bash
cd server
node index.js
# → 🎮 GameRoom server running on http://localhost:3001
```

### 3. Start the frontend (Terminal 2)

```bash
cd client
npx vite
# → Local: http://localhost:5173/
```

Open `http://localhost:5173` in two browser tabs to test multiplayer locally.

---

## Tech Stack

| Layer     | Tech                        |
|-----------|-----------------------------|
| Frontend  | React 18 + Vite             |
| Backend   | Node.js + Express           |
| Real-time | Socket.IO (WebSockets)      |
| Styling   | Custom CSS (no framework)   |
| State     | React useState + socket events |

---

## Game List (MVP)

| Game               | Genre           |
|--------------------|-----------------|
| Minecraft          | Sandbox         |
| Fortnite           | Battle Royale   |
| Rocket League      | Sports          |
| Valorant           | FPS             |
| Apex Legends       | Battle Royale   |
| Roblox             | Platform        |
| Call of Duty       | FPS             |
| Among Us           | Social Deduction|
| GTA Online         | Open World      |
| Fall Guys          | Party           |
| Overwatch 2        | Hero Shooter    |
| League of Legends  | MOBA            |

---

## Stretch Goals (post-MVP)

- [ ] User accounts & persistent history
- [ ] Game filtering by platform (PC / console / mobile)
- [ ] IGDB/RAWG API integration for real game data + cover art
- [ ] Discord bot integration
- [ ] Ranked / AI-powered suggestions
- [ ] Custom game lists per room
