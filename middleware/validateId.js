import { createError } from '../utils/createError.js';

// The largest value of the INTEGER type in PostgreSQL
export const MAX_ID = 2147483647;

export function validateId(req, res, next) {
  const { id } = req.params;
  if (!/^[1-9]\d*$/.test(id) || Number(id) > MAX_ID) {
    return next(createError(400, `Item ID must be a number from 1 to ${MAX_ID}`));
  }
  next();
}
