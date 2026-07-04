import React from 'react';
import { motion } from 'framer-motion';

/**
 * The app's signature loading motif: two soft, morphing gradient blobs
 * breathing in and out like a liquid droplet of sound. Used for route
 * suspense fallback and the room-entry transition.
 */
const LoadingScreen = ({ label = 'Loading...', fullscreen = false }) => {
  const content = (
    <div className="flex flex-col items-center justify-center gap-6">
      <div className="liquid-loader">
        <div className="liquid-blob" />
        <div className="liquid-blob delay" />
      </div>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="font-display text-sm tracking-wide text-ink-muted"
      >
        {label}
      </motion.p>
    </div>
  );

  if (!fullscreen) return content;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-base">
      {content}
    </div>
  );
};

export default LoadingScreen;
