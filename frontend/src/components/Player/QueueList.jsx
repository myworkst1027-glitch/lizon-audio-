import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { HiOutlineX, HiOutlineMusicNote } from 'react-icons/hi';
import AddTrackInput from './AddTrackInput.jsx';

const QueueList = ({ queue, currentIndex, onAdd, onRemove, isHost }) => (
  <div className="flex flex-col gap-4 h-full">
    <AddTrackInput onAdd={onAdd} />

    <div className="flex items-center justify-between px-1">
      <h4 className="text-xs uppercase tracking-widest text-ink-faint">
        Up next ({Math.max(0, queue.length - currentIndex - 1)})
      </h4>
    </div>

    <div className="flex-1 overflow-y-auto flex flex-col gap-2 pr-1 -mr-1">
      {queue.length === 0 && (
        <div className="flex flex-col items-center justify-center text-center text-ink-faint py-12 gap-2">
          <HiOutlineMusicNote className="text-3xl" />
          <p className="text-sm">Queue is empty. Paste a link above to start.</p>
        </div>
      )}
      <AnimatePresence initial={false}>
        {queue.map((track, i) => (
          <motion.div
            key={track._id}
            layout
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className={`flex items-center gap-3 rounded-xl p-2.5 transition-colors ${
              i === currentIndex ? 'bg-accent-violet/15 border border-accent-violet/30' : 'hover:bg-white/[0.04]'
            }`}
          >
            <img src={track.thumbnail} alt="" className="w-11 h-11 rounded-lg object-cover shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium truncate">{track.title}</p>
              <p className="text-xs text-ink-faint truncate">Added by {track.addedBy}</p>
            </div>
            {i === currentIndex && (
              <span className="text-[10px] uppercase tracking-wide text-accent-cyan font-semibold shrink-0">
                Playing
              </span>
            )}
            {isHost && i !== currentIndex && (
              <button
                onClick={() => onRemove(track._id)}
                className="btn-icon !w-8 !h-8 shrink-0"
                aria-label="Remove from queue"
              >
                <HiOutlineX className="text-sm" />
              </button>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  </div>
);

export default QueueList;
