import * as categoriesService from '../services/categories.service.js';

export async function getCategories(req, res) {
  const categories = await categoriesService.listCategories();
  res.status(200).json(categories);
}
