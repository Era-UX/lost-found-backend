import { Router } from 'express';
import * as categoriesController from '../controllers/categories.controller.js';
import { methodNotAllowed } from '../middleware/methodNotAllowed.js';

const router = Router();

router.route('/')
  .get(categoriesController.getCategories)
  .all(methodNotAllowed('GET'));

export default router;
