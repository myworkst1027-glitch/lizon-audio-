import { customAlphabet } from 'nanoid';

// Avoid ambiguous characters (0/O, 1/I/L) for easier verbal/typed sharing.
const ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
const nanoid = customAlphabet(ALPHABET, 6);

/**
 * Generates a unique 6-character room code, retrying on collision.
 * @param {mongoose.Model} RoomModel
 */
export const generateUniqueRoomCode = async (RoomModel) => {
  let code;
  let exists = true;
  let attempts = 0;

  while (exists && attempts < 10) {
    code = nanoid();
    // eslint-disable-next-line no-await-in-loop
    exists = await RoomModel.exists({ roomId: code });
    attempts += 1;
  }

  if (exists) {
    throw new Error('Could not generate a unique room code, please try again.');
  }

  return code;
};

export default generateUniqueRoomCode;
