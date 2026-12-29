import { Router } from 'express';

import authRoutes from './authRoutes.js';
import destinationRoutes from './destinationRoutes.js';
import criteriaRoutes from './criteriaRoutes.js';
import recommendationRoutes from './recommendationRoutes.js';
import adminRoutes from './adminRoutes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/destinations', destinationRoutes);
router.use('/criteria', criteriaRoutes);
router.use('/recommendations', recommendationRoutes);
router.use('/admin', adminRoutes);

export default router;
