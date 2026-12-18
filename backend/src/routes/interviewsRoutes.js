import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import {
  createInterview,
  deleteInterview,
  getInterview,
  listInterviews,
  updateInterview,
} from '../controllers/interviewsController.js';

const router = Router();

router.use(requireAuth);

router.route('/').get(listInterviews).post(createInterview);

router
  .route('/:id')
  .get(getInterview)
  .patch(updateInterview)
  .delete(deleteInterview);

export default router;