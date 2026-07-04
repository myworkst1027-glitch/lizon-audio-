import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { HiOutlineRefresh, HiArrowRight } from 'react-icons/hi';
import Logo from '../components/Common/Logo.jsx';
import LoadingScreen from '../components/Common/LoadingScreen.jsx';
import RoomCodeInput from '../components/Landing/RoomCodeInput.jsx';
import ListenerBadge from '../components/Landing/ListenerBadge.jsx';
import { useUser } from '../context/UserContext.jsx';
import api from '../services/api.js';

const Landing = () => {
  const navigate = useNavigate();
  const { userId, username, avatarColor, setUsername, regenerateUsername } = useUser();
  const [code, setCode] = useState('');
  const [mode, setMode] = useState('join'); // 'join' | 'create'
  const [loading, setLoading] = useState(false);
  const [transitioning, setTransitioning] = useState(false);
  const [error, setError] = useState('');
  const [editingName, setEditingName] = useState(false);

  const enterRoom = async (roomId) => {
    setTransitioning(true);
    // Small deliberate pause so the liquid transition reads as intentional,
    // not a stalled network request.
    await new Promise((r) => setTimeout(r, 550));
    navigate(`/room/${roomId}`, { state: { fresh: true } });
  };

  const handleCreateRoom = async () => {
    setError('');
    setLoading(true);
    try {
      const data = await api.createRoom({ username, isPrivate: true, userId, avatarColor });
      await enterRoom(data.roomId);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  const handleJoinRoom = async () => {
    setError('');
    if (code.length !== 6) {
      setError('Enter the full 6-character room code.');
      return;
    }
    setLoading(true);
    try {
      await api.getRoomInfo(code); // validates existence first for a clean error
      await enterRoom(code);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  if (transitioning) {
    return <LoadingScreen fullscreen label="Entering the room..." />;
  }

  return (
    <div className="min-h-screen flex flex-col items-center px-5 py-10 sm:py-16">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mb-10"
      >
        <Logo size="md" />
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="mb-8"
      >
        <ListenerBadge />
      </motion.div>

      <motion.h1
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.15 }}
        className="text-center font-display text-3xl sm:text-5xl font-bold leading-tight max-w-2xl mb-3"
      >
        Listen together,<br />
        <span className="shimmer-text">perfectly in sync.</span>
      </motion.h1>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="text-ink-muted text-center max-w-md mb-10"
      >
        Paste any YouTube link, share a room code, and hear the exact same
        moment together — no matter where you are.
      </motion.p>

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="w-full max-w-md glass-strong rounded-3xl p-6 sm:p-8"
      >
        {/* Identity row */}
        <div className="flex items-center justify-between mb-6 gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-9 h-9 rounded-full shrink-0 flex items-center justify-center font-display font-semibold text-sm"
              style={{ background: 'linear-gradient(135deg,#7C6CFF,#33E1ED)' }}
            >
              {username.charAt(0).toUpperCase()}
            </div>
            {editingName ? (
              <input
                autoFocus
                defaultValue={username}
                maxLength={20}
                onBlur={(e) => {
                  setUsername(e.target.value.trim() || username);
                  setEditingName(false);
                }}
                onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
                className="bg-transparent border-b border-white/20 outline-none text-sm font-medium w-32"
              />
            ) : (
              <button
                onClick={() => setEditingName(true)}
                className="text-sm font-medium truncate hover:text-accent-cyan transition-colors"
                title="Click to rename"
              >
                {username}
              </button>
            )}
          </div>
          <button
            onClick={regenerateUsername}
            className="btn-icon !w-9 !h-9"
            title="Generate a random name"
            aria-label="Generate random username"
          >
            <HiOutlineRefresh />
          </button>
        </div>

        {/* Mode toggle */}
        <div className="flex glass rounded-2xl p-1 mb-6">
          {['join', 'create'].map((m) => (
            <button
              key={m}
              onClick={() => { setMode(m); setError(''); }}
              className={`flex-1 py-2.5 rounded-xl text-sm font-display font-semibold transition-all ${
                mode === m ? 'bg-accent-gradient text-base' : 'text-ink-muted'
              }`}
            >
              {m === 'join' ? 'Join Room' : 'Create Room'}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {mode === 'join' ? (
            <motion.div
              key="join"
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 8 }}
              transition={{ duration: 0.2 }}
            >
              <p className="text-xs text-ink-muted text-center mb-4 uppercase tracking-widest">
                Enter room code
              </p>
              <RoomCodeInput value={code} onChange={setCode} />
              <button
                onClick={handleJoinRoom}
                disabled={loading || code.length !== 6}
                className="btn-primary w-full mt-6 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {loading ? 'Joining...' : 'Join Room'} <HiArrowRight />
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="create"
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -8 }}
              transition={{ duration: 0.2 }}
              className="text-center"
            >
              <p className="text-sm text-ink-muted mb-6">
                Start a private room and share the code with friends.
              </p>
              <button
                onClick={handleCreateRoom}
                disabled={loading}
                className="btn-primary w-full disabled:opacity-40"
              >
                {loading ? 'Creating...' : 'Create New Room'} <HiArrowRight />
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {error && (
          <p className="text-accent-coral text-sm text-center mt-4">{error}</p>
        )}

        <div className="divider-label">or</div>
        <p className="text-center text-xs text-ink-faint">
          Continuing as guest <span className="text-ink-muted">{username}</span> — no account needed.
        </p>
      </motion.div>
    </div>
  );
};

export default Landing;
