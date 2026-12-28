import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const NOT_FOUND_PAGE = path.join(__dirname, '..', 'public', '404.html');

// API clients get JSON, browsers get an HTML page
export function notFound(req, res, next) {
  if (req.path === '/api' || req.path.startsWith('/api/')) {
    const err = new Error(`Route ${req.method} ${req.originalUrl} does not exist`);
    err.status = 404;
    return next(err);
  }
  res.status(404).sendFile(NOT_FOUND_PAGE);
}
