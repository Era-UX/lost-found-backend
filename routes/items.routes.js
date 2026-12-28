import { Router } from 'express';
import * as itemsController from '../controllers/items.controller.js';
import { validateId } from '../middleware/validateId.js';
import { validateItem } from '../middleware/validateItem.js';
import { validateQuery } from '../middleware/validateQuery.js';
import { methodNotAllowed } from '../middleware/methodNotAllowed.js';

const router = Router();

router.route('/')
  .get(validateQuery, itemsController.getItems)
  .post(validateItem('full'), itemsController.createItem)
  .all(methodNotAllowed('GET, POST'));

// Must come before /:id, otherwise "stats" would be treated as an id
router.route('/stats')
  .get(itemsController.getStats)
  .all(methodNotAllowed('GET'));

router.route('/:id')
  .all(validateId)
  .get(itemsController.getItem)
  .put(validateItem('full'), itemsController.updateItem)
  .patch(validateItem('partial'), itemsController.updateItem)
  .delete(itemsController.deleteItem)
  .all(methodNotAllowed('GET, PUT, PATCH, DELETE'));

export default router;
