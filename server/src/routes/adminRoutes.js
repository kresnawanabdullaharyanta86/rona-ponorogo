import { Router } from 'express';
import * as controller from '../controllers/adminDestinationController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { requireAdmin } from '../middleware/adminMiddleware.js';

const router = Router();

router.use(requireAuth, requireAdmin);

router.get('/destinations', controller.getAll);
router.post('/destinations', controller.create);
router.put('/destinations/:id', controller.update);
router.delete('/destinations/:id', controller.remove);

export default router;
