import Room from '../models/Room.js';
import Message from '../models/Message.js';
import { extractYouTubeId, fetchYouTubeMetadata } from '../utils/youtube.js';

const MAX_QUEUE_SIZE = Number(process.env.MAX_QUEUE_SIZE) || 100;

// In-memory map of roomId -> Set of typing userIds, cleared per room lifetime.
// Kept out of Mongo since it's ephemeral, high-frequency data.
const typingUsers = new Map();

/**
 * Computes the "live" playback position by projecting elapsed time forward
 * from the last known state. This is what makes newly-joined clients (and
 * periodic resync pings) land on the correct timestamp instead of the
 * stale DB value.
 */
const getProjectedPlaybackState = (playback) => {
  if (!playback.isPlaying) {
    return { currentTime: playback.currentTime, isPlaying: false };
  }
  const elapsed = (Date.now() - playback.lastUpdated) / 1000;
  return { currentTime: playback.currentTime + elapsed, isPlaying: true };
};

const sanitizeText = (text = '') => text.toString().trim().slice(0, 500);

const publicMember = (m) => ({
  userId: m.userId,
  username: m.username,
  avatarColor: m.avatarColor,
  isHost: m.isHost,
  isOnline: m.isOnline,
});

const roomSnapshot = (room) => {
  const projected = getProjectedPlaybackState(room.playback);
  return {
    roomId: room.roomId,
    name: room.name,
    members: room.members.map(publicMember),
    queue: room.queue,
    playback: {
      isPlaying: projected.isPlaying,
      currentTime: projected.currentTime,
      currentIndex: room.playback.currentIndex,
    },
  };
};

export const initSocket = (io) => {
  io.on('connection', (socket) => {
    /**
     * ROOM_JOIN
     * Attaches this socket to a room, marks the member online (or adds a
     * new member record for listeners who skip the REST join step), and
     * broadcasts the current, drift-corrected playback state.
     */
    socket.on('room:join', async ({ roomId, userId, username, avatarColor, isHost }, ack) => {
      try {
        if (!roomId || !userId || !username) {
          return ack?.({ success: false, message: 'Missing required join fields.' });
        }

        const room = await Room.findOne({ roomId });
        if (!room) {
          return ack?.({ success: false, message: 'Room not found.' });
        }

        socket.data.roomId = roomId;
        socket.data.userId = userId;
        socket.data.username = username;

        let member = room.members.find((m) => m.userId === userId);
        if (member) {
          member.socketId = socket.id;
          member.isOnline = true;
        } else {
          const maxMembers = Number(process.env.MAX_MEMBERS_PER_ROOM) || 50;
          if (room.members.length >= maxMembers) {
            return ack?.({ success: false, message: 'Room is full.' });
          }
          room.members.push({
            socketId: socket.id,
            userId,
            username,
            avatarColor: avatarColor || '#7C6CFF',
            isHost: Boolean(isHost) && room.members.length === 0,
            isOnline: true,
          });
        }

        room.lastActivityAt = new Date();
        await room.save();

        socket.join(roomId);

        const snapshot = roomSnapshot(room);
        ack?.({ success: true, room: snapshot });

        socket.to(roomId).emit('member:joined', {
          member: publicMember(member || room.members[room.members.length - 1]),
          members: snapshot.members,
        });

        socket.to(roomId).emit('notification', {
          type: 'user_joined',
          message: `${username} joined the room`,
        });

        io.emit('stats:update'); // landing page listener count refresh signal
      } catch (err) {
        console.error('room:join error', err);
        ack?.({ success: false, message: 'Failed to join room.' });
      }
    });

    /**
     * PLAYBACK_PLAY / PAUSE / SEEK - host-only controls.
     * We trust the host's socket, but double-check isHost server-side to
     * prevent a non-host from spoofing an event.
     */
    const requireHost = async () => {
      const { roomId, userId } = socket.data;
      if (!roomId || !userId) return null;
      const room = await Room.findOne({ roomId });
      if (!room) return null;
      const member = room.members.find((m) => m.userId === userId);
      if (!member?.isHost) return null;
      return room;
    };

    socket.on('playback:play', async ({ currentTime }) => {
      const room = await requireHost();
      if (!room) return;
      room.playback.isPlaying = true;
      room.playback.currentTime = currentTime ?? room.playback.currentTime;
      room.playback.lastUpdated = Date.now();
      room.lastActivityAt = new Date();
      await room.save();

      io.to(room.roomId).emit('playback:sync', {
        isPlaying: true,
        currentTime: room.playback.currentTime,
        serverTime: Date.now(),
      });
      socket.to(room.roomId).emit('notification', { type: 'resumed', message: 'Playback resumed' });
    });

    socket.on('playback:pause', async ({ currentTime }) => {
      const room = await requireHost();
      if (!room) return;
      room.playback.isPlaying = false;
      room.playback.currentTime = currentTime ?? room.playback.currentTime;
      room.playback.lastUpdated = Date.now();
      room.lastActivityAt = new Date();
      await room.save();

      io.to(room.roomId).emit('playback:sync', {
        isPlaying: false,
        currentTime: room.playback.currentTime,
        serverTime: Date.now(),
      });
      socket.to(room.roomId).emit('notification', { type: 'paused', message: 'Playback paused' });
    });

    socket.on('playback:seek', async ({ currentTime }) => {
      const room = await requireHost();
      if (!room) return;
      room.playback.currentTime = currentTime;
      room.playback.lastUpdated = Date.now();
      await room.save();

      io.to(room.roomId).emit('playback:sync', {
        isPlaying: room.playback.isPlaying,
        currentTime,
        serverTime: Date.now(),
      });
    });

    /**
     * RESYNC_REQUEST - any client (usually on visibility/focus change or a
     * detected drift) can ask for the authoritative current position.
     */
    socket.on('playback:resync_request', async () => {
      const { roomId } = socket.data;
      if (!roomId) return;
      const room = await Room.findOne({ roomId });
      if (!room) return;
      const projected = getProjectedPlaybackState(room.playback);
      socket.emit('playback:sync', {
        isPlaying: projected.isPlaying,
        currentTime: projected.currentTime,
        serverTime: Date.now(),
      });
    });

    /**
     * QUEUE_ADD - any member can add a track (paste a YouTube URL/ID).
     * Server re-validates and fetches metadata rather than trusting the
     * client-supplied title/thumbnail.
     */
    socket.on('queue:add', async ({ input }, ack) => {
      try {
        const { roomId, username } = socket.data;
        if (!roomId) return ack?.({ success: false, message: 'Not in a room.' });

        const videoId = extractYouTubeId(input);
        if (!videoId) {
          return ack?.({ success: false, message: 'That does not look like a valid YouTube link.' });
        }

        const room = await Room.findOne({ roomId });
        if (!room) return ack?.({ success: false, message: 'Room not found.' });

        if (room.queue.length >= MAX_QUEUE_SIZE) {
          return ack?.({ success: false, message: 'Queue is full.' });
        }

        const meta = await fetchYouTubeMetadata(videoId);
        const track = {
          videoId,
          title: meta.title,
          thumbnail: meta.thumbnail,
          duration: 0,
          addedBy: username || 'Guest',
        };
        room.queue.push(track);

        // If nothing is currently loaded, start playing this track immediately.
        if (room.playback.currentIndex === -1) {
          room.playback.currentIndex = room.queue.length - 1;
          room.playback.isPlaying = true;
          room.playback.currentTime = 0;
          room.playback.lastUpdated = Date.now();
        }

        room.lastActivityAt = new Date();
        await room.save();

        io.to(roomId).emit('queue:update', { queue: room.queue, playback: room.playback });
        socket.to(roomId).emit('notification', {
          type: 'track_added',
          message: `${username} added "${track.title}"`,
        });
        ack?.({ success: true });
      } catch (err) {
        console.error('queue:add error', err);
        ack?.({ success: false, message: 'Failed to add track.' });
      }
    });

    socket.on('queue:remove', async ({ trackId }) => {
      const room = await requireHost();
      if (!room) return;
      const idx = room.queue.findIndex((t) => t._id.toString() === trackId);
      if (idx === -1) return;

      room.queue.splice(idx, 1);
      if (room.playback.currentIndex >= room.queue.length) {
        room.playback.currentIndex = room.queue.length - 1;
      }
      await room.save();
      io.to(room.roomId).emit('queue:update', { queue: room.queue, playback: room.playback });
    });

    /**
     * PLAYBACK_NEXT / PREVIOUS - host-only, advances currentIndex and
     * resets timestamp, then broadcasts the new "now playing" track.
     */
    const changeTrack = async (direction) => {
      const room = await requireHost();
      if (!room || room.queue.length === 0) return;

      let nextIndex = room.playback.currentIndex + direction;
      if (nextIndex < 0) nextIndex = 0;
      if (nextIndex >= room.queue.length) nextIndex = room.queue.length - 1;

      room.playback.currentIndex = nextIndex;
      room.playback.currentTime = 0;
      room.playback.isPlaying = true;
      room.playback.lastUpdated = Date.now();
      room.lastActivityAt = new Date();
      await room.save();

      io.to(room.roomId).emit('track:changed', {
        track: room.queue[nextIndex],
        currentIndex: nextIndex,
        playback: room.playback,
      });
      io.to(room.roomId).emit('notification', {
        type: 'song_changed',
        message: `Now playing: ${room.queue[nextIndex]?.title || 'Unknown'}`,
      });
    };

    socket.on('playback:next', () => changeTrack(1));
    socket.on('playback:previous', () => changeTrack(-1));

    /**
     * AUTO_ADVANCE - fired by the host's player when a track ends naturally.
     */
    socket.on('playback:track_ended', async () => {
      const room = await requireHost();
      if (!room || room.queue.length === 0) return;
      const hasNext = room.playback.currentIndex + 1 < room.queue.length;

      if (hasNext) {
        await changeTrack(1);
      } else {
        room.playback.isPlaying = false;
        room.playback.currentTime = 0;
        room.playback.lastUpdated = Date.now();
        await room.save();
        io.to(room.roomId).emit('playback:sync', {
          isPlaying: false,
          currentTime: 0,
          serverTime: Date.now(),
        });
      }
    });

    /**
     * CHAT
     */
    socket.on('chat:message', async ({ text }) => {
      const { roomId, userId, username } = socket.data;
      if (!roomId || !text) return;
      const clean = sanitizeText(text);
      if (!clean) return;

      const message = await Message.create({ roomId, userId, username, text: clean });
      io.to(roomId).emit('chat:message', {
        _id: message._id,
        userId,
        username,
        text: clean,
        type: 'message',
        createdAt: message.createdAt,
      });
    });

    socket.on('chat:typing', ({ isTyping }) => {
      const { roomId, username, userId } = socket.data;
      if (!roomId) return;

      if (!typingUsers.has(roomId)) typingUsers.set(roomId, new Map());
      const roomTyping = typingUsers.get(roomId);

      if (isTyping) roomTyping.set(userId, username);
      else roomTyping.delete(userId);

      socket.to(roomId).emit('chat:typing_update', {
        typingUsers: Array.from(roomTyping.values()),
      });
    });

    /**
     * ROOM_LEAVE / DISCONNECT
     */
    const handleLeave = async () => {
      const { roomId, userId, username } = socket.data;
      if (!roomId || !userId) return;

      try {
        const room = await Room.findOne({ roomId });
        if (!room) return;

        const member = room.members.find((m) => m.userId === userId);
        if (member) member.isOnline = false;

        // Promote the next online member to host if the host left.
        const wasHost = member?.isHost;
        if (wasHost) {
          member.isHost = false;
          const nextOnline = room.members.find((m) => m.isOnline && m.userId !== userId);
          if (nextOnline) {
            nextOnline.isHost = true;
            io.to(roomId).emit('notification', {
              type: 'host_changed',
              message: `${nextOnline.username} is now the host`,
            });
          }
        }

        // Clean up empty rooms after everyone has left to save DB space.
        const anyOnline = room.members.some((m) => m.isOnline);
        if (!anyOnline) {
          room.lastActivityAt = new Date();
        }
        await room.save();

        socket.to(roomId).emit('member:left', {
          userId,
          members: room.members.map(publicMember),
        });
        socket.to(roomId).emit('notification', {
          type: 'user_left',
          message: `${username} left the room`,
        });

        const roomTyping = typingUsers.get(roomId);
        if (roomTyping) {
          roomTyping.delete(userId);
          socket.to(roomId).emit('chat:typing_update', {
            typingUsers: Array.from(roomTyping.values()),
          });
        }

        io.emit('stats:update');
      } catch (err) {
        console.error('handleLeave error', err);
      }
    };

    socket.on('room:leave', async (ack) => {
      await handleLeave();
      socket.leave(socket.data.roomId);
      socket.data.roomId = null;
      ack?.({ success: true });
    });

    socket.on('disconnect', handleLeave);
  });
};

export default initSocket;
