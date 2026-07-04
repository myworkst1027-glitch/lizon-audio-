import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import LoadingScreen from '../Common/LoadingScreen.jsx';
import NotificationToast from '../Common/NotificationToast.jsx';
import NowPlaying from '../Player/NowPlaying.jsx';
import PlayerControls from '../Player/PlayerControls.jsx';
import QueueList from '../Player/QueueList.jsx';
import MemberList from './MemberList.jsx';
import ChatPanel from '../Chat/ChatPanel.jsx';
import RoomHeader from './RoomHeader.jsx';
import InviteModal from './InviteModal.jsx';
import MobileTabs from './MobileTabs.jsx';
import { useRoom } from '../../context/RoomContext.jsx';
import { useUser } from '../../context/UserContext.jsx';
import { useYouTubePlayer, DRIFT_CHECK_MS } from '../../hooks/useYouTubePlayer.js';

const RoomView = () => {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const { userId } = useUser();
  const {
    room, joinError, messages, typingUsers, notifications, isHost,
    joinRoom, leaveRoom, play, pause, seek, next, previous, trackEnded, requestResync,
    addTrack, removeTrack, sendMessage, setTyping,
  } = useRoom();

  const [joined, setJoined] = useState(false);
  const [showInvite, setShowInvite] = useState(false);
  const [mobileTab, setMobileTab] = useState('queue');
  const [volume, setVolume] = useState(70);
  const loadedVideoId = useRef(null);

  const currentTrack = room?.queue?.[room?.playback?.currentIndex] ?? null;

  const player = useYouTubePlayer({
    containerId: 'yt-player-target',
    isHost,
    onEnded: () => isHost && trackEnded(),
  });

  // --- Join the room on mount ---
  useEffect(() => {
    let cancelled = false;
    joinRoom(roomId.toUpperCase()).catch(() => {
      if (!cancelled) setTimeout(() => navigate('/404'), 800);
    });
    setJoined(true);
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId]);

  // Leave cleanly on unmount / tab close.
  useEffect(() => {
    const handleUnload = () => leaveRoom();
    window.addEventListener('beforeunload', handleUnload);
    return () => {
      window.removeEventListener('beforeunload', handleUnload);
      leaveRoom();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- Load whichever video the room says is current, whenever it changes ---
  useEffect(() => {
    if (!player.isReady || !currentTrack) return;
    if (loadedVideoId.current === currentTrack.videoId) return;
    loadedVideoId.current = currentTrack.videoId;
    player.loadVideo(currentTrack.videoId, room.playback.currentTime, room.playback.isPlaying);
  }, [player.isReady, currentTrack, player]);

  // --- Apply volume (local-only, never synced) ---
  useEffect(() => {
    if (player.isReady) player.setVolume(volume);
  }, [volume, player.isReady, player]);

  // --- Reconcile against the authoritative server state on every sync event ---
  useEffect(() => {
    if (!player.isReady || !room?.playback) return;
    player.reconcile({
      isPlaying: room.playback.isPlaying,
      currentTime: room.playback.currentTime,
      serverTime: Date.now(),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [room?.playback?.isPlaying, room?.playback?.currentTime, room?.playback?.currentIndex, player.isReady]);

  // --- Periodic drift correction: everyone (not just on events) checks in ---
  useEffect(() => {
    if (!player.isReady) return undefined;
    const interval = setInterval(() => {
      if (!isHost) requestResync();
    }, DRIFT_CHECK_MS);
    return () => clearInterval(interval);
  }, [player.isReady, isHost, requestResync]);

  // --- Resync immediately when the tab regains focus/visibility ---
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible' && !isHost) requestResync();
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [isHost, requestResync]);

  const handlePlayPause = useCallback(() => {
    if (!isHost) return;
    const t = player.getCurrentTime();
    if (room.playback.isPlaying) {
      player.pauseAt(t);
      pause(t);
    } else {
      player.playAt(t);
      play(t);
    }
  }, [isHost, player, room, play, pause]);

  const handleSeek = useCallback(
    (time) => {
      if (!isHost) return;
      player.seekTo(time);
      seek(time);
    },
    [isHost, player, seek]
  );

  if (!room) {
    if (joinError) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center gap-4 px-5 text-center">
          <h2 className="font-display text-xl font-bold">Couldn't join this room</h2>
          <p className="text-ink-muted max-w-sm">{joinError}</p>
          <button className="btn-primary" onClick={() => navigate('/')}>Back to LIZON</button>
        </div>
      );
    }
    return <LoadingScreen fullscreen label="Syncing with the room..." />;
  }

  return (
    <div className="min-h-screen flex flex-col max-w-6xl mx-auto w-full">
      <div id="yt-player-target" className="hidden" />
      <NotificationToast notifications={notifications} />
      {showInvite && <InviteModal roomId={room.roomId} onClose={() => setShowInvite(false)} />}

      <RoomHeader
        room={room}
        memberCount={room.members.filter((m) => m.isOnline).length}
        onInvite={() => setShowInvite(true)}
        onLeave={leaveRoom}
      />

      <div className="flex-1 grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-4 px-4 sm:px-6 pb-6">
        {/* Player column */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col gap-4"
        >
          <NowPlaying
            track={currentTrack}
            currentTime={player.currentTime}
            duration={player.duration}
            isPlaying={room.playback.isPlaying}
            isBuffering={player.isBuffering}
            onSeek={handleSeek}
            seekable={isHost}
          />
          <PlayerControls
            isHost={isHost}
            isPlaying={room.playback.isPlaying}
            onPlayPause={handlePlayPause}
            onNext={next}
            onPrevious={previous}
            volume={volume}
            onVolumeChange={setVolume}
            disabled={!currentTrack}
          />
          {!isHost && (
            <p className="text-center text-xs text-ink-faint -mt-2">
              Only the host can control playback — you're perfectly in sync 🎧
            </p>
          )}

          <div className="hidden lg:flex glass-strong rounded-3xl p-5 flex-1 min-h-[280px]">
            <QueueList
              queue={room.queue}
              currentIndex={room.playback.currentIndex}
              onAdd={addTrack}
              onRemove={removeTrack}
              isHost={isHost}
            />
          </div>
        </motion.div>

        {/* Side column: members + chat (desktop), tabbed (mobile) */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex flex-col gap-4 min-h-0"
        >
          <MobileTabs active={mobileTab} onChange={setMobileTab} />

          <div className={`glass-strong rounded-3xl p-4 ${mobileTab === 'queue' ? 'block' : 'hidden'} lg:hidden`}>
            <QueueList
              queue={room.queue}
              currentIndex={room.playback.currentIndex}
              onAdd={addTrack}
              onRemove={removeTrack}
              isHost={isHost}
            />
          </div>

          <div className={`glass-strong rounded-3xl p-4 flex-1 min-h-[320px] ${mobileTab === 'members' ? 'flex flex-col' : 'hidden'} lg:flex lg:flex-none lg:max-h-[220px]`}>
            <h4 className="text-xs uppercase tracking-widest text-ink-faint mb-2 px-2">
              In this room · {room.members.filter((m) => m.isOnline).length} online
            </h4>
            <MemberList members={room.members} />
          </div>

          <div className={`glass-strong rounded-3xl p-4 flex-1 min-h-[320px] ${mobileTab === 'chat' ? 'flex flex-col' : 'hidden'} lg:flex`}>
            <ChatPanel
              messages={messages}
              typingUsers={typingUsers}
              onSend={sendMessage}
              onTyping={setTyping}
            />
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default RoomView;
