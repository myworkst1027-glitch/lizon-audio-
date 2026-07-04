import React from 'react';
import { useNavigate } from 'react-router-dom';
import { HiOutlineUserGroup, HiOutlineShare, HiOutlineLogout } from 'react-icons/hi';
import Logo from '../Common/Logo.jsx';

const RoomHeader = ({ room, memberCount, onInvite, onLeave }) => {
  const navigate = useNavigate();

  const handleLeave = () => {
    onLeave();
    navigate('/');
  };

  return (
    <header className="flex items-center justify-between gap-3 px-4 sm:px-6 py-4">
      <div className="flex items-center gap-3 min-w-0">
        <div className="hidden sm:block">
          <Logo size="sm" />
        </div>
        <div className="min-w-0 sm:border-l sm:border-white/10 sm:pl-3">
          <h2 className="font-display font-semibold text-sm sm:text-base truncate">{room?.name}</h2>
          <p className="text-xs text-ink-faint font-mono">{room?.roomId}</p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <div className="hidden sm:flex items-center gap-1.5 glass rounded-full px-3 py-1.5 text-xs text-ink-muted mr-1">
          <HiOutlineUserGroup /> {memberCount}
        </div>
        <button onClick={onInvite} className="btn-icon" aria-label="Invite">
          <HiOutlineShare />
        </button>
        <button onClick={handleLeave} className="btn-icon hover:!bg-accent-coral/20" aria-label="Leave room">
          <HiOutlineLogout />
        </button>
      </div>
    </header>
  );
};

export default RoomHeader;
