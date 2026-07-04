import { body, param, validationResult } from 'express-validator';

/**
 * Runs accumulated express-validator checks and returns a 400 with
 * details if any failed.
 */
export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Invalid input.',
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  return next();
};

export const createRoomValidation = [
  body('name')
    .optional({ checkFalsy: true })
    .trim()
    .isLength({ max: 60 })
    .withMessage('Room name must be under 60 characters.')
    .escape(),
  body('username')
    .trim()
    .isLength({ min: 1, max: 30 })
    .withMessage('Username must be between 1 and 30 characters.')
    .matches(/^[a-zA-Z0-9 _'-]+$/)
    .withMessage('Username contains invalid characters.'),
  body('isPrivate').optional().isBoolean(),
  validate,
];

export const joinRoomValidation = [
  param('roomId')
    .trim()
    .toUpperCase()
    .isLength({ min: 6, max: 6 })
    .withMessage('Room code must be exactly 6 characters.'),
  body('username')
    .trim()
    .isLength({ min: 1, max: 30 })
    .withMessage('Username must be between 1 and 30 characters.')
    .matches(/^[a-zA-Z0-9 _'-]+$/)
    .withMessage('Username contains invalid characters.'),
  validate,
];

export const roomIdParamValidation = [
  param('roomId').trim().toUpperCase().isLength({ min: 6, max: 6 }),
  validate,
];
