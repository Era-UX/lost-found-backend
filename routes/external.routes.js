import { Router } from 'express';
import * as externalController from '../controllers/external.controller.js';
import { methodNotAllowed } from '../middleware/methodNotAllowed.js';

const router = Router();

router.route('/')
  .get(externalController.getBooks)
  .all(methodNotAllowed('GET'));

export default router;
