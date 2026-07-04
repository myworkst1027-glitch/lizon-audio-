import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema(
  {
    roomId: { type: String, required: true, index: true },
    userId: { type: String, required: true },
    username: { type: String, required: true, maxlength: 30 },
    text: { type: String, required: true, trim: true, maxlength: 500 },
    type: {
      type: String,
      enum: ['message', 'system'],
      default: 'message',
    },
  },
  { timestamps: true }
);

// Auto-expire chat history after 24 hours to keep the DB lean; rooms
// themselves are cleaned separately.
messageSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 });

const Message = mongoose.model('Message', messageSchema);

export default Message;
