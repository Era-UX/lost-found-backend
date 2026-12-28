import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { logger } from './middleware/logger.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';
import itemsRouter from './routes/items.routes.js';
import categoriesRouter from './routes/categories.routes.js';
import externalRouter from './routes/external.routes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app = express();

app.use(logger);
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use('/api/items', itemsRouter);
app.use('/api/categories', categoriesRouter);
app.use('/api/external', externalRouter);

app.use(notFound);
app.use(errorHandler);

export default app;
