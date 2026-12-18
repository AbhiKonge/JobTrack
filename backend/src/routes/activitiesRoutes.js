import { Router } from 'express';
import { listActivities } from '../controllers/activitiesController.js';

const router = Router();

router.get('/', listActivities);

export default router;
