import React, {
  createContext, useContext, useEffect, useState, useCallback, useRef,
} from 'react';
import socket from '../services/socket.js';
import { useUser } from './UserContext.jsx';

const RoomContext = createContext(null);

export const RoomProvider = ({ children }) => {
  const { userId, username, avatarColor } = useUser();

  const [room, setRoom] = useState(null); // { roomId, name, members, queue, playback }
  const [connected, setConnected] = useState(false);
  const [joinError, setJoinError] = useState(null);
  const [messages, setMessages] = useState([]);
  const [typingUsers, setTypingUsers] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [isHost, setIsHost] = useState(false);

  const roomIdRef = useRef(null);

  // Recompute host status whenever the member list changes (e.g. the
  // previous host disconnected and someone else was promoted server-side).
  useEffect(() => {
    if (!room?.members) return;
    const me = room.members.find((m) => m.userId === userId);
    if (me) setIsHost(Boolean(me.isHost));
  }, [room?.members, userId]);

  const pushNotification = useCallback((notif) => {
    const id = crypto.randomUUID();
    setNotifications((prev) => [...prev, { id, ...notif }]);
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    }, 4000);
  }, []);

  // --- Socket lifecycle & event wiring, set up once ---
  useEffect(() => {
    if (!socket.connected) socket.connect();

    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);

    const onMemberJoined = ({ members }) => {
      setRoom((r) => (r ? { ...r, members } : r));
    };
    const onMemberLeft = ({ members }) => {
      setRoom((r) => (r ? { ...r, members } : r));
    };
    const onPlaybackSync = (payload) => {
      setRoom((r) => (r ? { ...r, playback: { ...r.playback, ...payload } } : r));
    };
    const onQueueUpdate = ({ queue, playback }) => {
      setRoom((r) => (r ? { ...r, queue, playback: { ...r.playback, ...playback } } : r));
    };
    const onTrackChanged = ({ currentIndex, playback }) => {
      setRoom((r) => (r ? { ...r, playback: { ...r.playback, currentIndex, ...playback } } : r));
    };
    const onChatMessage = (msg) => {
      setMessages((prev) => [...prev, msg]);
    };
    const onTypingUpdate = ({ typingUsers: users }) => {
      setTypingUsers(users.filter((u) => u !== username));
    };
    const onNotification = (payload) => pushNotification(payload);

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('member:joined', onMemberJoined);
    socket.on('member:left', onMemberLeft);
    socket.on('playback:sync', onPlaybackSync);
    socket.on('queue:update', onQueueUpdate);
    socket.on('track:changed', onTrackChanged);
    socket.on('chat:message', onChatMessage);
    socket.on('chat:typing_update', onTypingUpdate);
    socket.on('notification', onNotification);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('member:joined', onMemberJoined);
      socket.off('member:left', onMemberLeft);
      socket.off('playback:sync', onPlaybackSync);
      socket.off('queue:update', onQueueUpdate);
      socket.off('track:changed', onTrackChanged);
      socket.off('chat:message', onChatMessage);
      socket.off('chat:typing_update', onTypingUpdate);
      socket.off('notification', onNotification);
    };
  }, [pushNotification, username]);

  const joinRoom = useCallback(
    (roomId, hostFlag = false) =>
      new Promise((resolve, reject) => {
        setJoinError(null);
        const attempt = () => {
          socket.emit(
            'room:join',
            { roomId, userId, username, avatarColor, isHost: hostFlag },
            (res) => {
              if (res?.success) {
                roomIdRef.current = roomId;
                setRoom(res.room);
                const me = res.room.members.find((m) => m.userId === userId);
                setIsHost(Boolean(me?.isHost));
                resolve(res.room);
              } else {
                setJoinError(res?.message || 'Failed to join room.');
                reject(new Error(res?.message));
              }
            }
          );
        };
        if (socket.connected) attempt();
        else socket.once('connect', attempt);
      }),
    [userId, username, avatarColor]
  );

  const leaveRoom = useCallback(() => {
    socket.emit('room:leave', () => {
      setRoom(null);
      setMessages([]);
      roomIdRef.current = null;
    });
  }, []);

  // --- Playback controls (host-gated on the server, but we also guard here) ---
  const play = useCallback((currentTime) => socket.emit('playback:play', { currentTime }), []);
  const pause = useCallback((currentTime) => socket.emit('playback:pause', { currentTime }), []);
  const seek = useCallback((currentTime) => socket.emit('playback:seek', { currentTime }), []);
  const next = useCallback(() => socket.emit('playback:next'), []);
  const previous = useCallback(() => socket.emit('playback:previous'), []);
  const trackEnded = useCallback(() => socket.emit('playback:track_ended'), []);
  const requestResync = useCallback(() => socket.emit('playback:resync_request'), []);

  const addTrack = useCallback(
    (input) =>
      new Promise((resolve, reject) => {
        socket.emit('queue:add', { input }, (res) => {
          if (res?.success) resolve(res);
          else reject(new Error(res?.message || 'Could not add track.'));
        });
      }),
    []
  );
  const removeTrack = useCallback((trackId) => socket.emit('queue:remove', { trackId }), []);

  const sendMessage = useCallback((text) => socket.emit('chat:message', { text }), []);
  const setTyping = useCallback((isTyping) => socket.emit('chat:typing', { isTyping }), []);

  const value = {
    room, connected, joinError, messages, typingUsers, notifications, isHost,
    joinRoom, leaveRoom,
    play, pause, seek, next, previous, trackEnded, requestResync,
    addTrack, removeTrack,
    sendMessage, setTyping,
  };

  return <RoomContext.Provider value={value}>{children}</RoomContext.Provider>;
};

export const useRoom = () => {
  const ctx = useContext(RoomContext);
  if (!ctx) throw new Error('useRoom must be used within a RoomProvider');
  return ctx;
};
