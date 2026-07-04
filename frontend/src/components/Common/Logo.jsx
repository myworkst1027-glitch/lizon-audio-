import React from 'react';

const Logo = ({ size = 'md' }) => {
  const sizes = {
    sm: { box: 'w-8 h-8', text: 'text-lg', gap: 'gap-2' },
    md: { box: 'w-11 h-11', text: 'text-2xl', gap: 'gap-3' },
    lg: { box: 'w-16 h-16', text: 'text-4xl', gap: 'gap-4' },
  };
  const s = sizes[size];

  return (
    <div className={`flex items-center ${s.gap}`}>
      <div className={`relative ${s.box} shrink-0`}>
        <div className="absolute inset-0 rounded-2xl bg-accent-gradient animate-wave-float opacity-90" />
        <div className="absolute inset-[3px] rounded-[14px] bg-base flex items-center justify-center">
          <div className="w-1/2 h-1/2 rounded-full bg-accent-gradient" />
        </div>
      </div>
      <span className={`font-display font-bold tracking-tight ${s.text}`}>
        <span className="text-ink">LIZON</span>{' '}
        <span className="shimmer-text">AUDIO ROOM</span>
      </span>
    </div>
  );
};

export default Logo;
