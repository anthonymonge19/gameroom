/**
 * ResultPage — shown after the game ends (unanimous match or timer expires).
 *
 * Displays the winning game, a "why it won" badge, and a full vote breakdown.
 * Unanimous wins get a confetti animation.
 */
export default function ResultPage({
  winner, summary, reason, message, isHost, onNewRound, onLeave,
}) {
  const isUnanimous = reason === 'unanimous';

  return (
    <div className="page result-page">
      {/* Background glow */}
      <div className="bg-glow glow-purple" />
      <div className="bg-glow glow-blue"   />

      {/* CSS confetti on unanimous win */}
      {isUnanimous && (
        <div className="confetti-wrap" aria-hidden="true">
          {Array.from({ length: 24 }).map((_, i) => (
            <div
              key={i}
              className={`confetti-piece c${i % 5}`}
              style={{
                left:             `${(i * 4.3) % 100}%`,
                animationDuration: `${2.2 + (i % 5) * 0.4}s`,
                animationDelay:    `${(i * 0.12) % 1.8}s`,
              }}
            />
          ))}
        </div>
      )}

      <div className="result-content">

        {/* ── Header ──────────────────────────────────────────────────── */}
        <div className="result-header">
          <div className="result-icon">{isUnanimous ? '🎉' : '🏆'}</div>
          <p className="result-message">{message}</p>
        </div>

        {/* ── Winner card ──────────────────────────────────────────────── */}
        {winner && (
          <div className="winner-card" style={{ background: winner.gradient }}>
            <div className="winner-card-deco" />
            <div className="winner-emoji">{winner.emoji}</div>
            <h1 className="winner-title">{winner.title}</h1>
            <div className="winner-tags">
              <span className="card-tag">{winner.genre}</span>
              <span className="card-tag">👥 {winner.players}</span>
            </div>
            <div className="winner-badge">
              {isUnanimous
                ? '⭐ Everyone picked this!'
                : `👍 ${winner.rightVotes ?? 0} vote${winner.rightVotes !== 1 ? 's' : ''}`}
            </div>
          </div>
        )}

        {/* ── Vote breakdown (top 5) ───────────────────────────────────── */}
        {summary && summary.length > 0 && (
          <div className="vote-summary">
            <p className="summary-title">Vote Breakdown</p>
            {summary.slice(0, 5).map((game, i) => (
              <div key={game.id} className={`summary-row ${i === 0 ? 'is-top' : ''}`}>
                <span className="s-rank">#{i + 1}</span>
                <span className="s-emoji">{game.emoji}</span>
                <span className="s-name">{game.title}</span>
                <div className="s-votes">
                  <span className="s-yes">👍 {game.rightVotes}</span>
                  <span className="s-no">👎 {game.leftVotes}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── Actions ──────────────────────────────────────────────────── */}
        <div className="result-actions">
          {isHost ? (
            <button className="btn btn-primary btn-large" onClick={onNewRound}>
              🔄 Play Again
            </button>
          ) : (
            <div className="waiting-row">
              <div className="spinner" />
              <span>Waiting for the host to start a new round…</span>
            </div>
          )}
          <button className="btn btn-ghost" onClick={onLeave}>
            Leave Room
          </button>
        </div>

      </div>
    </div>
  );
}
