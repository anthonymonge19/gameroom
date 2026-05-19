const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors({ origin: '*' }));
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] },
});

// ─── Game List ───────────────────────────────────────────────────────────────
// Hardcoded for MVP. Each game has an id, display info, and a gradient for the card.
const GAMES = [
  { id: 'minecraft',     title: 'Minecraft',           genre: 'Sandbox',          players: '2-8',   emoji: '⛏️',  gradient: 'linear-gradient(135deg, #4CAF50 0%, #1B5E20 100%)' },
  { id: 'fortnite',      title: 'Fortnite',             genre: 'Battle Royale',    players: '2-4',   emoji: '🔫',  gradient: 'linear-gradient(135deg, #7B1FA2 0%, #1A237E 100%)' },
  { id: 'rocket-league', title: 'Rocket League',        genre: 'Sports',           players: '2-8',   emoji: '🚀',  gradient: 'linear-gradient(135deg, #1565C0 0%, #0D47A1 100%)' },
  { id: 'valorant',      title: 'Valorant',             genre: 'FPS',              players: '2-10',  emoji: '🎯',  gradient: 'linear-gradient(135deg, #D32F2F 0%, #4A0000 100%)' },
  { id: 'apex',          title: 'Apex Legends',         genre: 'Battle Royale',    players: '2-3',   emoji: '🦅',  gradient: 'linear-gradient(135deg, #E64A19 0%, #BF360C 100%)' },
  { id: 'roblox',        title: 'Roblox',               genre: 'Platform',         players: '2+',    emoji: '🎮',  gradient: 'linear-gradient(135deg, #E53935 0%, #B71C1C 100%)' },
  { id: 'cod',           title: 'Call of Duty',         genre: 'FPS',              players: '2-18',  emoji: '💣',  gradient: 'linear-gradient(135deg, #546E7A 0%, #263238 100%)' },
  { id: 'among-us',      title: 'Among Us',             genre: 'Social Deduction', players: '4-15',  emoji: '🛸',  gradient: 'linear-gradient(135deg, #6A1B9A 0%, #311B92 100%)' },
  { id: 'gta',           title: 'GTA Online',           genre: 'Open World',       players: '2-30',  emoji: '🚗',  gradient: 'linear-gradient(135deg, #F57C00 0%, #E65100 100%)' },
  { id: 'fall-guys',     title: 'Fall Guys',            genre: 'Party',            players: '2-4',   emoji: '🏆',  gradient: 'linear-gradient(135deg, #E91E63 0%, #880E4F 100%)' },
  { id: 'overwatch',     title: 'Overwatch 2',          genre: 'Hero Shooter',     players: '2-10',  emoji: '⚡',  gradient: 'linear-gradient(135deg, #F57F17 0%, #E65100 100%)' },
  { id: 'league',        title: 'League of Legends',    genre: 'MOBA',             players: '2-10',  emoji: '⚔️',  gradient: 'linear-gradient(135deg, #0D47A1 0%, #1565C0 100%)' },
];

// ─── In-Memory Room Storage ──────────────────────────────────────────────────
// rooms[code] = { id, players[], votes{}, status, timer, timeLeft, winner }
const rooms = {};

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Generate a unique 5-char uppercase room code */
function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 5; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  // Retry if code already exists (extremely rare)
  return rooms[code] ? generateRoomCode() : code;
}

/**
 * Check if any game has been unanimously voted "right" by all connected players.
 * Requires all players to have voted right — not just some.
 */
function checkUnanimousWinner(room) {
  const playerIds = room.players.map((p) => p.id);
  if (playerIds.length === 0) return null;

  for (const game of GAMES) {
    const gameVotes = room.votes[game.id] || {};
    const allRight = playerIds.every((pid) => gameVotes[pid] === 'right');
    if (allRight) return game;
  }
  return null;
}

/**
 * Find the game with the most "right" votes. Used when the timer runs out.
 * Tiebreaker: whichever comes first in the GAMES array.
 */
function getMostPopularGame(room) {
  let best = null;
  let bestCount = -1;

  for (const game of GAMES) {
    const rightVotes = Object.values(room.votes[game.id] || {}).filter(
      (v) => v === 'right'
    ).length;
    if (rightVotes > bestCount) {
      bestCount = rightVotes;
      best = { ...game, rightVotes: bestCount };
    }
  }

  return best || { ...GAMES[Math.floor(Math.random() * GAMES.length)], rightVotes: 0 };
}

/** Build a sorted vote summary for the results screen */
function buildVoteSummary(room) {
  return GAMES.map((game) => {
    const gameVotes = room.votes[game.id] || {};
    const rightVotes = Object.values(gameVotes).filter((v) => v === 'right').length;
    const leftVotes  = Object.values(gameVotes).filter((v) => v === 'left').length;
    return { ...game, rightVotes, leftVotes, totalVotes: rightVotes + leftVotes };
  }).sort((a, b) => b.rightVotes - a.rightVotes);
}

// ─── Socket.IO ────────────────────────────────────────────────────────────────
io.on('connection', (socket) => {
  console.log(`[+] Connected: ${socket.id}`);

  // ── CREATE ROOM ──────────────────────────────────────────────────────────
  socket.on('create-room', ({ playerName }, callback) => {
    const code = generateRoomCode();
    const room = {
      id: code,
      players: [
        { id: socket.id, name: playerName || 'Player 1', isHost: true, votedCount: 0, emoji: '👑' },
      ],
      votes: {},
      status: 'lobby',   // lobby | playing | results
      timer: null,
      timeLeft: 90,
      winner: null,
    };

    rooms[code] = room;
    socket.join(code);
    socket.data.roomCode = code;

    console.log(`[+] Room ${code} created by "${playerName}"`);
    callback({ success: true, code, room, games: GAMES });
  });

  // ── JOIN ROOM ────────────────────────────────────────────────────────────
  socket.on('join-room', ({ code, playerName }, callback) => {
    const upper = (code || '').toUpperCase().trim();
    const room  = rooms[upper];

    if (!room)                    return callback({ success: false, error: 'Room not found. Check your code!' });
    if (room.status !== 'lobby')  return callback({ success: false, error: 'Game already in progress — wait for the next round!' });
    if (room.players.length >= 8) return callback({ success: false, error: 'Room is full (max 8 players).' });

    const emojis = ['🎮', '🕹️', '🎯', '🚀', '⚡', '🔥', '💥', '🌟'];
    room.players.push({
      id: socket.id,
      name: playerName || `Player ${room.players.length + 1}`,
      isHost: false,
      votedCount: 0,
      emoji: emojis[room.players.length % emojis.length],
    });

    socket.join(upper);
    socket.data.roomCode = upper;

    // Notify all players in the room that someone new joined
    io.to(upper).emit('room-update', { room });

    console.log(`[+] "${playerName}" joined room ${upper}`);
    callback({ success: true, code: upper, room, games: GAMES });
  });

  // ── START GAME (host only) ───────────────────────────────────────────────
  socket.on('start-game', ({ code }) => {
    const room = rooms[code];
    if (!room) return;

    const player = room.players.find((p) => p.id === socket.id);
    if (!player?.isHost || room.status !== 'lobby') return;

    // Reset any previous round state
    room.status    = 'playing';
    room.timeLeft  = 90;
    room.votes     = {};
    room.winner    = null;
    room.players.forEach((p) => (p.votedCount = 0));

    io.to(code).emit('game-started', { games: GAMES, timeLeft: room.timeLeft });

    // Server-side countdown — broadcasts every second
    room.timer = setInterval(() => {
      room.timeLeft -= 1;
      io.to(code).emit('timer-update', { timeLeft: room.timeLeft });

      if (room.timeLeft <= 0) {
        clearInterval(room.timer);
        room.timer = null;

        const winner  = getMostPopularGame(room);
        const summary = buildVoteSummary(room);
        room.status   = 'results';
        room.winner   = winner;

        io.to(code).emit('game-over', {
          winner,
          summary,
          reason:  'timeout',
          message: "⏰ Time's up! Here's the crowd favourite:",
        });
        console.log(`[=] Room ${code} timed out — winner: ${winner.title}`);
      }
    }, 1000);

    console.log(`[>] Game started in room ${code}`);
  });

  // ── VOTE ─────────────────────────────────────────────────────────────────
  socket.on('vote', ({ code, gameId, direction }) => {
    const room = rooms[code];
    if (!room || room.status !== 'playing') return;

    // Record the vote (overwrites if duplicate, shouldn't happen in normal flow)
    if (!room.votes[gameId]) room.votes[gameId] = {};
    room.votes[gameId][socket.id] = direction;

    // Increment this player's voted count for the progress bar
    const player = room.players.find((p) => p.id === socket.id);
    if (player) player.votedCount += 1;

    // Broadcast updated progress to everyone
    io.to(code).emit('vote-update', { votes: room.votes, players: room.players });

    // Check for a unanimous winner after every vote
    const winner = checkUnanimousWinner(room);
    if (winner) {
      clearInterval(room.timer);
      room.timer    = null;
      room.status   = 'results';
      room.winner   = winner;

      const summary = buildVoteSummary(room);
      io.to(code).emit('game-over', {
        winner,
        summary,
        reason:  'unanimous',
        message: '🎉 Perfect match! Everyone wants to play:',
      });
      console.log(`[★] Unanimous winner in room ${code}: ${winner.title}`);
    }
  });

  // ── NEW ROUND (host only) ────────────────────────────────────────────────
  socket.on('new-round', ({ code }) => {
    const room = rooms[code];
    if (!room) return;

    const player = room.players.find((p) => p.id === socket.id);
    if (!player?.isHost) return;

    // Stop any running timer
    if (room.timer) { clearInterval(room.timer); room.timer = null; }

    room.status  = 'lobby';
    room.votes   = {};
    room.winner  = null;
    room.players.forEach((p) => (p.votedCount = 0));

    io.to(code).emit('round-reset', { room });
    console.log(`[~] New round in room ${code}`);
  });

  // ── DISCONNECT ───────────────────────────────────────────────────────────
  socket.on('disconnect', () => {
    const code = socket.data?.roomCode;
    if (!code || !rooms[code]) return;

    const room  = rooms[code];
    const index = room.players.findIndex((p) => p.id === socket.id);
    if (index === -1) return;

    const leaving = room.players.splice(index, 1)[0];

    if (room.players.length === 0) {
      // Clean up empty room
      if (room.timer) clearInterval(room.timer);
      delete rooms[code];
      console.log(`[-] Room ${code} deleted (empty)`);
    } else {
      // If the host disconnected, promote the next player
      if (leaving.isHost) {
        room.players[0].isHost = true;
        room.players[0].emoji  = '👑';
      }
      io.to(code).emit('player-left', { room, playerName: leaving.name });
    }

    console.log(`[-] "${leaving.name}" left room ${code}`);
  });
});

// ─── Health Check ─────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', activeRooms: Object.keys(rooms).length });
});

// ─── Serve Frontend (production) ──────────────────────────────────────────────
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../client/dist')));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(__dirname, '../client/dist/index.html'));
  });
}

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`🎮 GameRoom server running on http://localhost:${PORT}`);
});
