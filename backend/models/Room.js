import mongoose from 'mongoose';

/**
 * A single track in the room's queue.
 */
const trackSchema = new mongoose.Schema(
  {
    videoId: { type: String, required: true, trim: true },
    title: { type: String, default: 'Untitled', trim: true, maxlength: 200 },
    thumbnail: { type: String, default: '' },
    duration: { type: Number, default: 0 }, // seconds
    addedBy: { type: String, default: 'Guest' },
  },
  { _id: true, timestamps: true }
);

/**
 * A connected member of a room. This mirrors live socket presence but is
 * persisted so refreshing / rejoining restores role and identity quickly.
 */
const memberSchema = new mongoose.Schema(
  {
    socketId: { type: String, default: null },
    userId: { type: String, required: true }, // client-generated stable id (uuid)
    username: { type: String, required: true, trim: true, maxlength: 30 },
    avatarColor: { type: String, default: '#7C6CFF' },
    isHost: { type: Boolean, default: false },
    isOnline: { type: Boolean, default: true },
    joinedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const playbackStateSchema = new mongoose.Schema(
  {
    isPlaying: { type: Boolean, default: false },
    currentTime: { type: Number, default: 0 }, // seconds, last known position
    lastUpdated: { type: Number, default: () => Date.now() }, // epoch ms, for drift calc
    currentIndex: { type: Number, default: -1 }, // index into queue
  },
  { _id: false }
);

const roomSchema = new mongoose.Schema(
  {
    roomId: {
      type: String,
      required: true,
      unique: true,
      index: true,
      minlength: 6,
      maxlength: 6,
    },
    name: { type: String, default: 'Untitled Room', trim: true, maxlength: 60 },
    isPrivate: { type: Boolean, default: true },
    hostUserId: { type: String, required: true },
    members: { type: [memberSchema], default: [] },
    queue: { type: [trackSchema], default: [] },
    playback: { type: playbackStateSchema, default: () => ({}) },
    createdAt: { type: Date, default: Date.now },
    lastActivityAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true }
);

// TTL-style cleanup handled by a scheduled job (see utils/cleanup.js) rather
// than a strict TTL index, since we want to only clear truly inactive rooms.
roomSchema.index({ lastActivityAt: 1 });

const Room = mongoose.model('Room', roomSchema);

export default Room;
