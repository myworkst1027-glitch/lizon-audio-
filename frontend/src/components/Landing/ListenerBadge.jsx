import React, { useEffect, useState } from 'react';
import api from '../../services/api.js';

const ListenerBadge = () => {
  const [count, setCount] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const fetchCount = async () => {
      try {
        const data = await api.getListenerCount();
        if (!cancelled) setCount(data.listeners);
      } catch {
        if (!cancelled) setCount(0);
      }
    };
    fetchCount();
    const interval = setInterval(fetchCount, 15000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  return (
    <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-1.5 text-xs text-ink-muted">
      <span className="relative flex h-2 w-2">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent-mint opacity-75" />
        <span className="relative inline-flex rounded-full h-2 w-2 bg-accent-mint" />
      </span>
      {count === null ? 'Connecting...' : `${count} listening live right now`}
    </div>
  );
};

export default ListenerBadge;
