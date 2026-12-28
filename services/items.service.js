import * as itemsRepository from '../repositories/items.repository.js';
import * as categoriesRepository from '../repositories/categories.repository.js';
import { createError } from '../utils/createError.js';

const DEFAULT_LIMIT = 10;

// Trims strings, so stored data looks the same no matter how the client typed it
function normalize(data) {
  const result = {};
  if (data.title !== undefined) result.title = data.title.trim();
  if (data.categoryId !== undefined) result.categoryId = data.categoryId;
  if (data.foundAt !== undefined) result.foundAt = data.foundAt.trim();
  if (data.dateFound !== undefined) result.dateFound = data.dateFound.trim();
  if (data.claimed !== undefined) result.claimed = data.claimed;
  return result;
}

function notFoundError(id) {
  return createError(404, `Item with ID ${id} does not exist`);
}

// Business rule: once the owner has picked up an item, it cannot become unclaimed again
function checkClaimRule(oldItem, newItem) {
  if (oldItem.claimed && !newItem.claimed) {
    throw createError(409, 'A claimed item cannot be marked as unclaimed again');
  }
}

function compareItems(field, order) {
  const direction = order === 'asc' ? 1 : -1;
  return (a, b) => a[field].localeCompare(b[field]) * direction;
}

export async function listItems(query) {
  const category = query.category?.trim().toLowerCase();
  const search = query.search?.trim();
  const sort = query.sort ?? 'dateFound';
  const order = query.order ?? 'desc';
  const page = Number(query.page ?? 1);
  const limit = Number(query.limit ?? DEFAULT_LIMIT);

  if (category && !(await categoriesRepository.findByName(category))) {
    throw createError(400, `Category "${category}" does not exist`);
  }

  // Filter and search are done in SQL, sorting and pagination here
  const items = await itemsRepository.findAll({ category, search });
  items.sort(compareItems(sort, order));

  const totalItems = items.length;
  const start = (page - 1) * limit;

  return {
    data: items.slice(start, start + limit),
    pagination: { page, limit, totalItems, totalPages: Math.ceil(totalItems / limit) },
  };
}

export async function getStats() {
  return itemsRepository.getStats();
}

export async function getItemById(id) {
  const item = await itemsRepository.findById(id);
  if (!item) throw notFoundError(id);
  return item;
}

export async function createItem(data) {
  return itemsRepository.create(normalize(data));
}

// Used by PUT and PATCH. PUT sends every field, so nothing old is left after the merge.
export async function updateItem(id, changes) {
  const oldItem = await getItemById(id);
  const newItem = { ...oldItem, ...normalize(changes) };
  checkClaimRule(oldItem, newItem);

  const updated = await itemsRepository.update(id, newItem);
  if (!updated) throw notFoundError(id);
  return updated;
}

export async function deleteItem(id) {
  const deleted = await itemsRepository.remove(id);
  if (!deleted) throw notFoundError(id);
}
