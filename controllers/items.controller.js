import * as itemsService from '../services/items.service.js';

export async function getItems(req, res) {
  const result = await itemsService.listItems(req.query);
  res.status(200).json(result);
}

export async function getStats(req, res) {
  const stats = await itemsService.getStats();
  res.status(200).json(stats);
}

export async function getItem(req, res) {
  const item = await itemsService.getItemById(req.params.id);
  res.status(200).json(item);
}

export async function createItem(req, res) {
  const item = await itemsService.createItem(req.body);
  res.status(201).json(item);
}

// PUT and PATCH: the difference is only in validation (all fields or some fields)
export async function updateItem(req, res) {
  const item = await itemsService.updateItem(req.params.id, req.body);
  res.status(200).json(item);
}

export async function deleteItem(req, res) {
  await itemsService.deleteItem(req.params.id);
  res.status(204).end();
}
