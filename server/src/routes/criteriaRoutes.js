import { Router } from 'express';
import * as controller from '../controllers/criteriaController.js';
const router = Router();
router.get('/', controller.getAll);
export default router;
