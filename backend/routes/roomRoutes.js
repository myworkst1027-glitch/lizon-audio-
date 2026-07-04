import express from 'express';
import {
  createRoom,
  getRoomInfo,
  joinRoom,
  getLiveListenerCount,
} from '../controllers/roomController.js';
import {
  createRoomValidation,
  joinRoomValidation,
  roomIdParamValidation,
} from '../middleware/validators.js';
import { createRoomLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.get('/stats/listeners', getLiveListenerCount);
router.post('/rooms', createRoomLimiter, createRoomValidation, createRoom);
router.get('/rooms/:roomId', roomIdParamValidation, getRoomInfo);
router.post('/rooms/:roomId/join', joinRoomValidation, joinRoom);

export default router;
