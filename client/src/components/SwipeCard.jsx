import { useState, useRef, useEffect } from 'react';

/**
 * SwipeCard — interactive Tinder-style swipeable game card.
 *
 * Drag (mouse or touch) left/right to vote PASS or PLAY.
 * If dragged past SWIPE_THRESHOLD pixels the card flies off screen
 * and onVote(direction) is called once the animation completes.
 * Releasing before the threshold snaps the card back.
 */

const SWIPE_THRESHOLD = 80; // px needed to commit a vote

export default function SwipeCard({ game, onVote }) {
  // x/y offset while dragging
  const [pos, setPos]       = useState({ x: 0, y: 0 });
  // 'right' | 'left' | null — triggers the fly-off CSS animation
  const [leaving, setLeaving] = useState(null);

  // Refs for values that event handlers need without re-registering
  const isDragging = useRef(false);
  const startX     = useRef(0);
  const startY     = useRef(0);
  const voted      = useRef(false); // guard against double-calling onVote

  // ── Drag handlers ────────────────────────────────────────────────────────

  const dragStart = (clientX, clientY) => {
    if (leaving || voted.current) return;
    isDragging.current = true;
    startX.current     = clientX;
    startY.current     = clientY;
  };

  const dragMove = (clientX, clientY) => {
    if (!isDragging.current) return;
    setPos({ x: clientX - startX.current, y: clientY - startY.current });
  };

  const dragEnd = () => {
    if (!isDragging.current) return;
    isDragging.current = false;

    // Read the latest pos via the state setter callback to avoid stale closure
    setPos((prev) => {
      if (Math.abs(prev.x) >= SWIPE_THRESHOLD && !voted.current) {
        const dir = prev.x > 0 ? 'right' : 'left';
        voted.current = true;
        setLeaving(dir);
        // Give the CSS transition time to animate the card off screen
        setTimeout(() => onVote(dir), 420);
      } else {
        // Snap back to center
        return { x: 0, y: 0 };
      }
      return prev;
    });
  };

  // ── Mouse events (desktop) ───────────────────────────────────────────────

  const onMouseDown = (e) => {
    e.preventDefault();
    dragStart(e.clientX, e.clientY);
  };

  // Attach move/up on window so dragging outside the card still works
  useEffect(() => {
    const move = (e) => dragMove(e.clientX, e.clientY);
    const up   = ()  => dragEnd();

    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup',   up);
    return () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseup',   up);
    };
  }, []); // intentionally empty — uses refs, no closure over state

  // ── Touch events (mobile) ────────────────────────────────────────────────

  const onTouchStart = (e) => {
    dragStart(e.touches[0].clientX, e.touches[0].clientY);
  };
  const onTouchMove = (e) => {
    // Prevent the page from scrolling while swiping a card
    e.preventDefault();
    dragMove(e.touches[0].clientX, e.touches[0].clientY);
  };
  const onTouchEnd = () => dragEnd();

  // ── Computed transform ───────────────────────────────────────────────────

  const rotation = pos.x * 0.07; // subtle rotation as card drags

  let transform, transition;

  if (leaving === 'right') {
    transform  = 'translateX(140vw) rotate(28deg)';
    transition = 'transform 0.42s ease-in';
  } else if (leaving === 'left') {
    transform  = 'translateX(-140vw) rotate(-28deg)';
    transition = 'transform 0.42s ease-in';
  } else {
    transform  = `translate(${pos.x}px, ${pos.y}px) rotate(${rotation}deg)`;
    transition = isDragging.current
      ? 'none'
      : 'transform 0.35s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
  }

  // ── Overlay opacity ──────────────────────────────────────────────────────

  const overlayOpacity = Math.min(Math.abs(pos.x) / SWIPE_THRESHOLD, 1);
  const showPlay = pos.x >  16;
  const showPass = pos.x < -16;

  return (
    <div
      className="game-card"
      style={{
        background: game.gradient,
        transform,
        transition,
        cursor: isDragging.current ? 'grabbing' : 'grab',
      }}
      onMouseDown={onMouseDown}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      {/* PLAY overlay (dragging right) */}
      {showPlay && (
        <div
          className="vote-label vote-label-play"
          style={{ opacity: overlayOpacity }}
        >
          PLAY ✓
        </div>
      )}

      {/* PASS overlay (dragging left) */}
      {showPass && (
        <div
          className="vote-label vote-label-pass"
          style={{ opacity: overlayOpacity }}
        >
          PASS ✗
        </div>
      )}

      {/* Card content */}
      <div className="card-body">
        <div className="card-emoji">{game.emoji}</div>
        <h2 className="card-title">{game.title}</h2>
        <div className="card-tags">
          <span className="card-tag">{game.genre}</span>
          <span className="card-tag">👥 {game.players}</span>
        </div>
      </div>

      {/* Decorative circles for depth */}
      <div className="card-deco"   />
      <div className="card-deco-2" />
    </div>
  );
}
