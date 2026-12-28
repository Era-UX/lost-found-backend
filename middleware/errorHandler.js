import { STATUS_CODES } from 'node:http';

// PostgreSQL error codes that are caused by the client's data
const DATABASE_ERRORS = {
  23505: { status: 409, message: 'This record already exists' },
  23503: { status: 400, message: 'Selected category does not exist' },
};

// Express recognises an error handler by its four parameters, so "next" must stay
// even though we never call it
export function errorHandler(err, req, res, next) {
  // express.json() marks malformed JSON with this type
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({
      error: 'Bad Request',
      message: 'Request body contains invalid JSON',
      requestId: req.id,
    });
  }

  const databaseError = DATABASE_ERRORS[err.code];
  if (databaseError) {
    const { status, message } = databaseError;
    console.error(`[${req.id}] Database error ${err.code}:`, err.detail);
    return res.status(status).json({ error: STATUS_CODES[status], message, requestId: req.id });
  }

  const status = err.status ?? 500;

  if (err.details) {
    return res.status(status).json({ error: err.message, details: err.details, requestId: req.id });
  }

  if (status >= 500) {
    // Full details only in the terminal, never to the client
    console.error(`[${req.id}]`, err);
    return res.status(status).json({
      error: STATUS_CODES[status],
      // 502 has our own safe message, any other server error gets a general one
      message: status === 502 ? err.message : 'Something went wrong on the server. Please try again later.',
      requestId: req.id,
    });
  }

  res.status(status).json({ error: STATUS_CODES[status], message: err.message, requestId: req.id });
}
