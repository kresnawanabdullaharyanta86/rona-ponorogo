
import { Router } from 'express';
import * as controller from '../controllers/recommendationController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
const router = Router();
router.post('/', requireAuth, controller.create);
export default router;
