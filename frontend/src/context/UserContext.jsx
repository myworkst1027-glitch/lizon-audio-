import React, { createContext, useContext, useState, useCallback } from 'react';
import { generateRandomUsername, randomAvatarColor } from '../utils/username.js';

const UserContext = createContext(null);

const STORAGE_KEY = 'lizon_identity';

const loadIdentity = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    /* ignore corrupted storage */
  }
  return {
    userId: crypto.randomUUID(),
    username: generateRandomUsername(),
    avatarColor: randomAvatarColor(),
  };
};

export const UserProvider = ({ children }) => {
  const [identity, setIdentity] = useState(loadIdentity);

  const persist = useCallback((next) => {
    setIdentity(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, []);

  const setUsername = useCallback(
    (username) => persist({ ...identity, username }),
    [identity, persist]
  );

  const regenerateUsername = useCallback(() => {
    persist({ ...identity, username: generateRandomUsername(), avatarColor: randomAvatarColor() });
  }, [identity, persist]);

  return (
    <UserContext.Provider value={{ ...identity, setUsername, regenerateUsername }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error('useUser must be used within a UserProvider');
  return ctx;
};
