import { useState } from 'react';

/**
 * LobbyPage — shows after creating or joining a room.
 * Displays the room code, connected players, and a Start Game button for the host.
 */
export default function LobbyPage({ roomCode, players, isHost, onStartGame, onLeave }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(roomCode).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  // Fill the grid up to 8 slots so empty spots are visible
  const emptySlots = Math.max(0, 8 - players.length);

  return (
    <div className="page lobby-page">
      <div className="bg-glow glow-purple" />

      <div className="lobby-content">

        {/* ── Header ──────────────────────────────────────────────────── */}
        <div className="lobby-header">
          <h1 className="page-title">Game Lobby</h1>
          <p className="page-subtitle">
            {isHost
              ? 'Share the code then hit Start when everyone is in!'
              : 'Waiting for the host to start the game…'}
          </p>
        </div>

        {/* ── Room Code ────────────────────────────────────────────────── */}
        <div className="room-code-section">
          <p className="room-code-label">Room Code</p>
          <div className="room-code-box" onClick={handleCopy} title="Click to copy">
            <span className="room-code">{roomCode}</span>
            <button className="copy-btn">
              {copied ? '✓ Copied!' : '📋 Copy'}
            </button>
          </div>
          <p className="room-code-hint">Tap to copy — share with friends to join</p>
        </div>

        {/* ── Players ──────────────────────────────────────────────────── */}
        <div>
          <p className="section-title">Players ({players.length} / 8)</p>
          <div className="players-grid">
            {players.map((player) => (
              <div
                key={player.id}
                className={`player-card ${player.isHost ? 'is-host' : ''}`}
              >
                <div className="player-avatar">{player.emoji}</div>
                <div className="player-info">
                  <span className="player-name">{player.name}</span>
                  {player.isHost && <span className="host-badge">Host</span>}
                </div>
              </div>
            ))}

            {/* Empty waiting slots */}
            {Array.from({ length: emptySlots }).map((_, i) => (
              <div key={`empty-${i}`} className="player-card is-empty">
                <div className="player-avatar">＋</div>
                <span className="player-name-empty">Waiting…</span>
              </div>
            ))}
          </div>
        </div>

        {/* ── Actions ──────────────────────────────────────────────────── */}
        <div className="lobby-actions">
          {isHost ? (
            <button
              className="btn btn-primary btn-large"
              onClick={onStartGame}
            >
              {players.length < 2 ? '🚀 Start Solo (testing)' : '🚀 Start Game!'}
            </button>
          ) : (
            <div className="waiting-row">
              <div className="spinner" />
              <span>Waiting for host to start…</span>
            </div>
          )}

          <button className="btn btn-ghost" onClick={onLeave}>
            ← Leave Room
          </button>
        </div>

      </div>
    </div>
  );
}
