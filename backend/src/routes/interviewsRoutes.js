import { Router } from 'express';
import {
  createInterview,
  deleteInterview,
  getInterview,
  listInterviews,
  updateInterview,
} from '../controllers/interviewsController.js';

const router = Router();

router.route('/').get(listInterviews).post(createInterview);
router
  .route('/:id')
  .get(getInterview)
  .patch(updateInterview)
  .delete(deleteInterview);

export default router;
