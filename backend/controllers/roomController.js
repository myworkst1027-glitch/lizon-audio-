import { nanoid } from 'nanoid';
import Room from '../models/Room.js';
import { generateUniqueRoomCode } from '../utils/generateCode.js';
import { randomAvatarColor } from '../utils/username.js';
import { asyncHandler } from '../middleware/errorHandler.js';

/**
 * POST /api/rooms
 * Creates a new room and registers the creator as host.
 */
export const createRoom = asyncHandler(async (req, res) => {
  const { name, username, isPrivate = true, userId: clientUserId, avatarColor } = req.body;
  // Prefer the client's persistent guest identity so the REST-created
  // member record and the later Socket.IO join resolve to the same user.
  const userId = clientUserId || nanoid(12);
  const roomId = await generateUniqueRoomCode(Room);

  const room = await Room.create({
    roomId,
    name: name?.trim() || `${username}'s Room`,
    isPrivate,
    hostUserId: userId,
    members: [
      {
        userId,
        username,
        avatarColor: avatarColor || randomAvatarColor(),
        isHost: true,
        isOnline: false, // becomes true once the socket actually connects
      },
    ],
  });

  res.status(201).json({
    success: true,
    data: {
      roomId: room.roomId,
      name: room.name,
      userId,
      isHost: true,
    },
  });
});

/**
 * GET /api/rooms/:roomId
 * Fetches public room info to validate a room exists before joining
 * (used by the landing page "Join Room" flow).
 */
export const getRoomInfo = asyncHandler(async (req, res) => {
  const { roomId } = req.params;
  const room = await Room.findOne({ roomId });

  if (!room) {
    return res.status(404).json({ success: false, message: 'Room not found. Check the code and try again.' });
  }

  const onlineCount = room.members.filter((m) => m.isOnline).length;

  return res.json({
    success: true,
    data: {
      roomId: room.roomId,
      name: room.name,
      memberCount: onlineCount,
      currentTrack: room.queue[room.playback.currentIndex] || null,
      isPlaying: room.playback.isPlaying,
    },
  });
});

/**
 * POST /api/rooms/:roomId/join
 * Validates a join attempt and issues the joining user an identity.
 * Actual real-time presence is established over Socket.IO afterwards.
 */
export const joinRoom = asyncHandler(async (req, res) => {
  const { roomId } = req.params;
  const { username, userId: clientUserId } = req.body;

  const room = await Room.findOne({ roomId });
  if (!room) {
    return res.status(404).json({ success: false, message: 'Room not found. Check the code and try again.' });
  }

  const alreadyMember = clientUserId && room.members.some((m) => m.userId === clientUserId);
  const maxMembers = Number(process.env.MAX_MEMBERS_PER_ROOM) || 50;
  if (!alreadyMember && room.members.length >= maxMembers) {
    return res.status(403).json({ success: false, message: 'This room is full.' });
  }

  const userId = clientUserId || nanoid(12);

  res.status(200).json({
    success: true,
    data: {
      roomId: room.roomId,
      name: room.name,
      userId,
      isHost: false,
    },
  });
});

/**
 * GET /api/stats/listeners
 * Global live listener count across all rooms - shown on the landing page.
 */
export const getLiveListenerCount = asyncHandler(async (req, res) => {
  const rooms = await Room.find({}, 'members');
  const count = rooms.reduce(
    (sum, r) => sum + r.members.filter((m) => m.isOnline).length,
    0
  );
  res.json({ success: true, data: { listeners: count, rooms: rooms.length } });
});
