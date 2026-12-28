import { appendFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOG_DIR = path.join(__dirname, '..', 'logs');
const LOG_FILE = path.join(LOG_DIR, 'requests.log');

// Gives every request an ID (sent back in error responses and the X-Request-Id header)
// and logs it when the response is finished, e.g.
// [2026-12-07T10:15:02.123Z] GET /api/items 200 4ms 3f2a...
export function logger(req, res, next) {
  const start = Date.now();
  req.id = randomUUID();
  res.set('X-Request-Id', req.id);

  res.on('finish', async () => {
    const duration = Date.now() - start;
    const line = `[${new Date(start).toISOString()}] ${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms ${req.id}`;
    console.log(line);

    try {
      await mkdir(LOG_DIR, { recursive: true });
      await appendFile(LOG_FILE, line + '\n', 'utf8');
    } catch (err) {
      console.error('Failed to write request log:', err);
    }
  });

  next();
}
