import { useState } from 'react';
import SwipeCard from '../components/SwipeCard.jsx';

/**
 * GamePage — the main swipe-voting screen.
 *
 * Shows a stack of game cards (Tinder-style). Players swipe right to vote
 * "I want to play this" or left to pass. A timer bar runs across the top.
 * Player progress bars at the bottom show how far along everyone is.
 */
export default function GamePage({ games, players, votes, timeLeft, myId, onVote, onLeave }) {
  // Which card index this player is currently on
  const [currentIndex, setCurrentIndex] = useState(0);

  const totalGames  = games.length;
  const isDone      = currentIndex >= totalGames;
  const currentGame = games[currentIndex];

  // Called by SwipeCard (after exit animation) or by the button row
  const handleVote = (direction) => {
    if (!currentGame) return;
    onVote(currentGame.id, direction);
    setCurrentIndex((prev) => prev + 1);
  };

  // ── Timer bar ────────────────────────────────────────────────────────────
  const timerPct   = (timeLeft / 90) * 100;
  const timerColor = timeLeft > 30 ? '#6d28d9'
                   : timeLeft > 10 ? '#f59e0b'
                   :                 '#ef4444';

  return (
    <div className="page game-page">

      {/* ── Timer bar ───────────────────────────────────────────────────── */}
      <div className="timer-track">
        <div
          className="timer-fill"
          style={{ width: `${timerPct}%`, backgroundColor: timerColor }}
        />
      </div>

      {/* ── Header row ──────────────────────────────────────────────────── */}
      <div className="game-header">
        <button className="btn-icon" onClick={onLeave} title="Leave game">✕</button>
        <div className="timer-display" style={{ color: timerColor }}>
          ⏱ {timeLeft}s
        </div>
        <div className="card-counter">
          {isDone ? '✓ Done' : `${currentIndex + 1} / ${totalGames}`}
        </div>
      </div>

      {/* ── Card stack ──────────────────────────────────────────────────── */}
      <div className="card-area">
        {isDone ? (
          /* Player has swiped all cards — waiting for others / timer */
          <div className="done-card">
            <div className="done-icon">⏳</div>
            <h2>Waiting for results…</h2>
            <p>You've voted on all games! Hang tight while others finish or the timer runs out.</p>
          </div>
        ) : (
          <div className="card-stack">
            {/*
              Render current card + up to 2 cards behind it for a "stack" depth effect.
              Only the top card (offset 0) is interactive.
              The cards behind are slightly scaled-down and shifted upward.
            */}
            {[2, 1, 0].map((offset) => {
              const game = games[currentIndex + offset];
              if (!game) return null;

              const isTop = offset === 0;

              return (
                <div
                  key={game.id}
                  className="card-layer"
                  style={{
                    zIndex: 3 - offset,
                    transform: isTop
                      ? 'none'
                      : `translateY(${offset * -10}px) scale(${1 - offset * 0.045})`,
                    opacity: isTop ? 1 : 1 - offset * 0.18,
                    pointerEvents: isTop ? 'auto' : 'none',
                  }}
                >
                  {isTop ? (
                    /* Interactive top card with swipe gestures */
                    <SwipeCard game={game} onVote={handleVote} />
                  ) : (
                    /* Static background card — just visual depth */
                    <div className="game-card" style={{ background: game.gradient }}>
                      <div className="card-body">
                        <div className="card-emoji">{game.emoji}</div>
                        <h2 className="card-title">{game.title}</h2>
                      </div>
                      <div className="card-deco" />
                      <div className="card-deco-2" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Swipe hint (first card only) ─────────────────────────────────── */}
      {currentIndex === 0 && !isDone && (
        <div className="swipe-hint">
          <span className="hint-pass">👈 Pass</span>
          <span className="hint-mid">swipe to vote</span>
          <span className="hint-play">Play 👉</span>
        </div>
      )}

      {/* ── Player progress bars ─────────────────────────────────────────── */}
      <div className="progress-list">
        {players.map((player) => {
          const pct = totalGames > 0 ? ((player.votedCount || 0) / totalGames) * 100 : 0;
          return (
            <div
              key={player.id}
              className={`progress-row ${player.id === myId ? 'is-me' : ''}`}
            >
              <span className="progress-emoji">{player.emoji}</span>
              <div className="progress-bar-track">
                <div className="progress-bar-fill" style={{ width: `${pct}%` }} />
              </div>
              <span className="progress-count">{player.votedCount || 0}</span>
            </div>
          );
        })}
      </div>

      {/* ── Button fallback (also acts as mobile helper) ─────────────────── */}
      {!isDone && (
        <div className="vote-btns">
          <button
            className="vote-btn vote-btn-pass"
            onClick={() => handleVote('left')}
            title="Pass"
          >
            ✕
          </button>
          <button
            className="vote-btn vote-btn-play"
            onClick={() => handleVote('right')}
            title="Play!"
          >
            ♥
          </button>
        </div>
      )}
    </div>
  );
}
