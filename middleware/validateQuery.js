import { validationError } from './validateItem.js';

export const MAX_LIMIT = 50;

const SORT_FIELDS = ['dateFound', 'title'];
const ORDERS = ['asc', 'desc'];
const KNOWN_PARAMS = ['category', 'search', 'sort', 'order', 'page', 'limit'];

function isPositiveInteger(value) {
  return /^[1-9]\d*$/.test(value);
}

// Checks GET /api/items query parameters. It only reads req.query:
// in Express 5 req.query is read-only, so defaults are applied in the service.
// The service also checks the category, because the list of categories is in the database.
export function validateQuery(req, res, next) {
  const query = req.query;
  const details = [];

  for (const param of KNOWN_PARAMS) {
    // ?page=1&page=2 arrives as an array
    if (query[param] !== undefined && typeof query[param] !== 'string') {
      details.push({ field: param, message: `Parameter "${param}" must be given only once` });
    }
  }
  if (details.length > 0) return next(validationError(details));

  const { sort, order, page, limit } = query;

  if (sort !== undefined && !SORT_FIELDS.includes(sort)) {
    details.push({ field: 'sort', message: `Sort must be one of: ${SORT_FIELDS.join(', ')}` });
  }
  if (order !== undefined && !ORDERS.includes(order)) {
    details.push({ field: 'order', message: 'Order must be asc or desc' });
  }
  if (page !== undefined && !isPositiveInteger(page)) {
    details.push({ field: 'page', message: 'Page must be a positive integer' });
  }
  if (limit !== undefined && (!isPositiveInteger(limit) || Number(limit) > MAX_LIMIT)) {
    details.push({ field: 'limit', message: `Limit must be an integer from 1 to ${MAX_LIMIT}` });
  }

  if (details.length > 0) return next(validationError(details));
  next();
}

