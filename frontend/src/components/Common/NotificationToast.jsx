import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  HiOutlineUserAdd, HiOutlineLogout, HiOutlineMusicNote,
  HiOutlinePause, HiOutlinePlay, HiOutlineBell,
} from 'react-icons/hi';

const ICONS = {
  user_joined: HiOutlineUserAdd,
  user_left: HiOutlineLogout,
  song_changed: HiOutlineMusicNote,
  track_added: HiOutlineMusicNote,
  paused: HiOutlinePause,
  resumed: HiOutlinePlay,
  host_changed: HiOutlineBell,
};

const NotificationToast = ({ notifications }) => (
  <div className="fixed top-4 right-4 z-40 flex flex-col gap-2 max-w-[calc(100vw-2rem)] sm:max-w-sm">
    <AnimatePresence>
      {notifications.map((n) => {
        const Icon = ICONS[n.type] || HiOutlineBell;
        return (
          <motion.div
            key={n.id}
            initial={{ opacity: 0, x: 40, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 40, scale: 0.95 }}
            className="glass-strong rounded-xl px-4 py-3 flex items-center gap-3 text-sm"
          >
            <span className="w-8 h-8 rounded-full bg-accent-gradient flex items-center justify-center shrink-0">
              <Icon className="text-base" />
            </span>
            <span className="text-ink/90 truncate">{n.message}</span>
          </motion.div>
        );
      })}
    </AnimatePresence>
  </div>
);

export default NotificationToast;
