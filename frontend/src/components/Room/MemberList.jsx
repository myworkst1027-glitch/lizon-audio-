import React from 'react';
import { HiStar } from 'react-icons/hi';

const MemberList = ({ members }) => (
  <div className="flex flex-col gap-1 overflow-y-auto">
    {members.map((m) => (
      <div key={m.userId} className="flex items-center gap-3 px-2 py-2 rounded-xl hover:bg-white/[0.04]">
        <div className="relative shrink-0">
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center font-display font-semibold text-sm"
            style={{ background: m.avatarColor }}
          >
            {m.username.charAt(0).toUpperCase()}
          </div>
          {m.isOnline && (
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-accent-mint border-2 border-base" />
          )}
        </div>
        <span className="text-sm font-medium truncate flex-1">{m.username}</span>
        {m.isHost && (
          <span className="flex items-center gap-1 text-[10px] uppercase tracking-wide text-accent-amber font-semibold shrink-0">
            <HiStar /> Host
          </span>
        )}
      </div>
    ))}
  </div>
);

export default MemberList;
