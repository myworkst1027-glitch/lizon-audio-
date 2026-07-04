import React from 'react';
import { motion } from 'framer-motion';
import { formatTime } from '../../utils/format.js';

const NowPlaying = ({ track, currentTime, duration, isPlaying, isBuffering, onSeek, seekable }) => {
  const pct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  const handleBarClick = (e) => {
    if (!seekable || !duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / rect.width;
    onSeek(Math.max(0, Math.min(duration, ratio * duration)));
  };

  return (
    <div className="glass-strong rounded-3xl p-5 sm:p-6">
      <div className="flex items-center gap-4">
        <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden shrink-0 bg-white/5">
          {track?.thumbnail ? (
            <img src={track.thumbnail} alt="" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <div className="liquid-loader !w-10 !h-10">
                <div className="liquid-blob" />
              </div>
            </div>
          )}
          {isPlaying && (
            <div className="absolute bottom-1.5 right-1.5 flex gap-[2px] items-end h-3">
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  className="w-[3px] bg-accent-cyan rounded-full"
                  animate={{ height: ['30%', '100%', '50%', '90%', '30%'] }}
                  transition={{ duration: 1.1, repeat: Infinity, delay: i * 0.15 }}
                />
              ))}
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs uppercase tracking-widest text-ink-faint mb-1">
            {isBuffering ? 'Buffering…' : isPlaying ? 'Now Playing' : 'Paused'}
          </p>
          <h3 className="font-display font-semibold text-base sm:text-lg leading-snug line-clamp-2">
            {track?.title || 'Nothing queued yet'}
          </h3>
          {track?.addedBy && (
            <p className="text-xs text-ink-faint mt-1">Added by {track.addedBy}</p>
          )}
        </div>
      </div>

      <div className="mt-5">
        <div
          className={`h-1.5 rounded-full bg-white/10 relative overflow-hidden ${seekable ? 'cursor-pointer' : ''}`}
          onClick={handleBarClick}
        >
          <div
            className="absolute inset-y-0 left-0 bg-accent-gradient rounded-full transition-[width] duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="flex justify-between mt-2 text-xs font-mono text-ink-faint">
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>
    </div>
  );
};

export default NowPlaying;
