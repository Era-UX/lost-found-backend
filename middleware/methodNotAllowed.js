// Used with router.route(...).all() for methods the endpoint does not support
export function methodNotAllowed(allowed) {
  return (req, res, next) => {
    res.set('Allow', allowed);
    const err = new Error(`Method ${req.method} is not allowed on ${req.originalUrl}`);
    err.status = 405;
    next(err);
  };
}
