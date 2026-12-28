// Error with an HTTP status, so the central error handler knows which code to send
export function createError(status, message, cause) {
  const err = new Error(message, { cause });
  err.status = status;
  return err;
}
