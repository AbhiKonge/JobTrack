import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import { listActivities } from '../controllers/activitiesController.js';

const router = Router();

router.use(requireAuth);

router.get('/', listActivities);

export default router;