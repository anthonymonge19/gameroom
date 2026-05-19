import { useState, useEffect } from 'react';
import socket from './socket';
import HomePage   from './pages/HomePage.jsx';
import LobbyPage  from './pages/LobbyPage.jsx';
import GamePage   from './pages/GamePage.jsx';
import ResultPage from './pages/ResultPage.jsx';

export default function App() {
  // ── Navigation ──────────────────────────────────────────────────────────
  const [page, setPage] = useState('home'); // home | lobby | game | results

  // ── Room & player state ──────────────────────────────────────────────────
  const [playerName, setPlayerName] = useState('');
  const [roomCode,   setRoomCode]   = useState('');
  const [players,    setPlayers]    = useState([]);
  const [isHost,     setIsHost]     = useState(false);

  // ── Game state ───────────────────────────────────────────────────────────
  const [games,      setGames]      = useState([]);
  const [votes,      setVotes]      = useState({});
  const [timeLeft,   setTimeLeft]   = useState(90);
  const [winner,     setWinner]     = useState(null);
  const [summary,    setSummary]    = useState([]);
  const [winReason,  setWinReason]  = useState('');
  const [winMessage, setWinMessage] = useState('');

  // ── Toast notification ───────────────────────────────────────────────────
  const [toast, setToast] = useState('');
  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  // ── Socket event listeners ───────────────────────────────────────────────
  useEffect(() => {
    // Another player joined or left while in lobby
    socket.on('room-update', ({ room }) => {
      setPlayers(room.players);
      const me = room.players.find((p) => p.id === socket.id);
      if (me) setIsHost(me.isHost);
    });

    // A player left the room mid-game or in lobby
    socket.on('player-left', ({ room, playerName: name }) => {
      setPlayers(room.players);
      showToast(`${name} left the room`);
    });

    // Host pressed "Start Game"
    socket.on('game-started', ({ games: list, timeLeft: t }) => {
      setGames(list);
      setTimeLeft(t);
      setVotes({});
      setPage('game');
    });

    // Server tick: countdown update
    socket.on('timer-update', ({ timeLeft: t }) => setTimeLeft(t));

    // A player voted — update progress bars
    socket.on('vote-update', ({ votes: v, players: p }) => {
      setVotes(v);
      setPlayers(p);
    });

    // Game ended (unanimous or timeout)
    socket.on('game-over', ({ winner: w, summary: s, reason, message }) => {
      setWinner(w);
      setSummary(s);
      setWinReason(reason);
      setWinMessage(message);
      setPage('results');
    });

    // Host triggered a new round — everyone goes back to lobby
    socket.on('round-reset', ({ room }) => {
      setPlayers(room.players);
      setVotes({});
      setWinner(null);
      setSummary([]);
      setPage('lobby');
    });

    return () => {
      socket.off('room-update');
      socket.off('player-left');
      socket.off('game-started');
      socket.off('timer-update');
      socket.off('vote-update');
      socket.off('game-over');
      socket.off('round-reset');
    };
  }, []);

  // ── Actions passed down as props ─────────────────────────────────────────

  const createRoom = (name) => {
    setPlayerName(name);
    socket.emit('create-room', { playerName: name }, (res) => {
      if (res.success) {
        setRoomCode(res.code);
        setPlayers(res.room.players);
        setGames(res.games);
        setIsHost(true);
        setPage('lobby');
      } else {
        showToast('Failed to create room. Please try again.');
      }
    });
  };

  const joinRoom = (code, name) => {
    setPlayerName(name);
    socket.emit('join-room', { code, playerName: name }, (res) => {
      if (res.success) {
        setRoomCode(res.code);
        setPlayers(res.room.players);
        setGames(res.games);
        setIsHost(false);
        setPage('lobby');
      } else {
        showToast(res.error || 'Failed to join room.');
      }
    });
  };

  const startGame  = () => socket.emit('start-game', { code: roomCode });
  const castVote   = (gameId, direction) => socket.emit('vote', { code: roomCode, gameId, direction });
  const newRound   = () => socket.emit('new-round', { code: roomCode });

  const leaveRoom  = () => {
    // Disconnect and immediately reconnect so the socket is fresh for a new room
    socket.disconnect();
    socket.connect();
    setPage('home');
    setRoomCode('');
    setPlayers([]);
    setGames([]);
    setVotes({});
    setWinner(null);
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="app">
      {/* Toast notification banner */}
      {toast && <div className="toast">{toast}</div>}

      {page === 'home' && (
        <HomePage onCreateRoom={createRoom} onJoinRoom={joinRoom} />
      )}
      {page === 'lobby' && (
        <LobbyPage
          roomCode={roomCode}
          players={players}
          isHost={isHost}
          onStartGame={startGame}
          onLeave={leaveRoom}
        />
      )}
      {page === 'game' && (
        <GamePage
          games={games}
          players={players}
          votes={votes}
          timeLeft={timeLeft}
          myId={socket.id}
          onVote={castVote}
          onLeave={leaveRoom}
        />
      )}
      {page === 'results' && (
        <ResultPage
          winner={winner}
          summary={summary}
          reason={winReason}
          message={winMessage}
          isHost={isHost}
          players={players}
          onNewRound={newRound}
          onLeave={leaveRoom}
        />
      )}
    </div>
  );
}
