import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HiOutlineClipboardCopy, HiOutlineCheck, HiOutlineX } from 'react-icons/hi';

const InviteModal = ({ roomId, onClose }) => {
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const inviteLink = `${window.location.origin}/room/${roomId}`;

  const copy = async (text, setFlag) => {
    try {
      await navigator.clipboard.writeText(text);
      setFlag(true);
      setTimeout(() => setFlag(false), 1800);
    } catch {
      /* clipboard denied - silently ignore, buttons remain usable */
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-5"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          onClick={(e) => e.stopPropagation()}
          className="glass-strong rounded-3xl p-6 sm:p-8 w-full max-w-sm relative"
        >
          <button onClick={onClose} className="btn-icon !w-9 !h-9 absolute right-4 top-4" aria-label="Close">
            <HiOutlineX />
          </button>
          <h3 className="font-display font-bold text-xl mb-1">Invite friends</h3>
          <p className="text-sm text-ink-muted mb-6">Share the code or link to bring others in.</p>

          <p className="text-xs uppercase tracking-widest text-ink-faint mb-2">Room code</p>
          <div className="flex items-center gap-2 mb-5">
            <div className="flex-1 font-mono text-2xl tracking-[0.3em] glass rounded-xl py-3 text-center">
              {roomId}
            </div>
            <button onClick={() => copy(roomId, setCopiedCode)} className="btn-icon" aria-label="Copy room code">
              {copiedCode ? <HiOutlineCheck className="text-accent-mint" /> : <HiOutlineClipboardCopy />}
            </button>
          </div>

          <p className="text-xs uppercase tracking-widest text-ink-faint mb-2">Invite link</p>
          <div className="flex items-center gap-2">
            <div className="flex-1 text-sm glass rounded-xl py-3 px-4 truncate text-ink-muted">
              {inviteLink}
            </div>
            <button onClick={() => copy(inviteLink, setCopiedLink)} className="btn-icon" aria-label="Copy invite link">
              {copiedLink ? <HiOutlineCheck className="text-accent-mint" /> : <HiOutlineClipboardCopy />}
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default InviteModal;
