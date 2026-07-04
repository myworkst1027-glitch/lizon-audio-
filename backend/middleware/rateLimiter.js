import rateLimit from 'express-rate-limit';

/**
 * General API rate limiter - protects REST endpoints from abuse.
 */
export const apiLimiter = rateLimit({
  windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 60_000,
  max: Number(process.env.RATE_LIMIT_MAX) || 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests. Please slow down and try again shortly.',
  },
});

/**
 * Stricter limiter for room creation to prevent spam-creating rooms.
 */
export const createRoomLimiter = rateLimit({
  windowMs: 60_000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many rooms created. Please wait a minute before creating another.',
  },
});
