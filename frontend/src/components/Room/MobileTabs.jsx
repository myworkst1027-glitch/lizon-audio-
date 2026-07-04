import React from 'react';
import { HiOutlineMusicNote, HiOutlineChat, HiOutlineUserGroup } from 'react-icons/hi';

const TABS = [
  { id: 'queue', label: 'Queue', icon: HiOutlineMusicNote },
  { id: 'chat', label: 'Chat', icon: HiOutlineChat },
  { id: 'members', label: 'Members', icon: HiOutlineUserGroup },
];

const MobileTabs = ({ active, onChange }) => (
  <div className="flex glass rounded-2xl p-1 lg:hidden">
    {TABS.map((t) => {
      const Icon = t.icon;
      return (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-display font-semibold transition-all ${
            active === t.id ? 'bg-accent-gradient text-base' : 'text-ink-muted'
          }`}
        >
          <Icon /> {t.label}
        </button>
      );
    })}
  </div>
);

export default MobileTabs;
