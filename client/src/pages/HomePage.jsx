import { useState } from 'react';

/**
 * HomePage — entry point where players enter their name
 * and either create a new room or join an existing one via code.
 */
export default function HomePage({ onCreateRoom, onJoinRoom }) {
  const [name,     setName]     = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [mode,     setMode]     = useState(''); // '' | 'create' | 'join'
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);

  const validateName = () => {
    if (!name.trim()) { setError('Please enter your name first!'); return false; }
    setError('');
    return true;
  };

  const handleCreate = () => {
    if (!validateName()) return;
    setLoading(true);
    onCreateRoom(name.trim());
  };

  const handleJoin = () => {
    if (!validateName()) return;
    if (!joinCode.trim()) { setError('Please enter a room code!'); return; }
    setLoading(true);
    onJoinRoom(joinCode.trim(), name.trim());
  };

  return (
    <div className="page home-page">
      {/* Background glow blobs */}
      <div className="bg-glow glow-purple" />
      <div className="bg-glow glow-blue"   />

      <div className="home-content">

        {/* ── Logo ──────────────────────────────────────────────────────── */}
        <div className="logo-section">
          <div className="logo-icon">🎮</div>
          <h1 className="logo-title">GameRoom</h1>
          <p className="logo-subtitle">Stop arguing. Start playing.</p>
        </div>

        {/* ── Name input (always visible) ───────────────────────────────── */}
        <div className="input-group">
          <label className="input-label">Your Name</label>
          <input
            className="input-field"
            type="text"
            placeholder="Enter your name…"
            value={name}
            maxLength={20}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                if (mode === 'create') handleCreate();
                else if (mode === 'join') handleJoin();
              }
            }}
            autoFocus
          />
        </div>

        {/* ── Mode: nothing selected → two big buttons ─────────────────── */}
        {mode === '' && (
          <div className="button-group">
            <button
              className="btn btn-primary btn-large"
              onClick={() => { setError(''); setMode('create'); }}
            >
              🏠 Create Room
            </button>
            <button
              className="btn btn-outline btn-large"
              onClick={() => { setError(''); setMode('join'); }}
            >
              🚪 Join Room
            </button>
          </div>
        )}

        {/* ── Mode: create ─────────────────────────────────────────────── */}
        {mode === 'create' && (
          <div className="action-section">
            <p className="action-hint">
              Create a private room and share the code with your friends.
            </p>
            <div className="button-group">
              <button
                className="btn btn-primary btn-large"
                onClick={handleCreate}
                disabled={loading}
              >
                {loading ? 'Creating…' : 'Create Room →'}
              </button>
              <button className="btn btn-ghost" onClick={() => { setMode(''); setError(''); setLoading(false); }}>
                ← Back
              </button>
            </div>
          </div>
        )}

        {/* ── Mode: join ───────────────────────────────────────────────── */}
        {mode === 'join' && (
          <div className="action-section">
            <div className="input-group">
              <label className="input-label">Room Code</label>
              <input
                className="input-field code-input"
                type="text"
                placeholder="ABCDE"
                value={joinCode}
                maxLength={5}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                onKeyDown={(e) => e.key === 'Enter' && handleJoin()}
                autoFocus
              />
            </div>
            <div className="button-group">
              <button
                className="btn btn-primary btn-large"
                onClick={handleJoin}
                disabled={loading}
              >
                {loading ? 'Joining…' : 'Join Room →'}
              </button>
              <button className="btn btn-ghost" onClick={() => { setMode(''); setError(''); setJoinCode(''); setLoading(false); }}>
                ← Back
              </button>
            </div>
          </div>
        )}

        {/* ── Error message ────────────────────────────────────────────── */}
        {error && <div className="error-box">{error}</div>}

        {/* ── Feature tags ─────────────────────────────────────────────── */}
        <div className="feature-pills">
          <span className="pill">⚡ Real-time</span>
          <span className="pill">🃏 Swipe to vote</span>
          <span className="pill">👥 Up to 8 players</span>
          <span className="pill">📱 Mobile friendly</span>
        </div>

      </div>
    </div>
  );
}
