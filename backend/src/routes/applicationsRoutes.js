import { Router } from 'express';
import { requireAuth } from '../middleware/requireAuth.js';
import {
  createApplication,
  deleteApplication,
  getApplication,
  listApplications,
  updateApplication,
} from '../controllers/applicationsController.js';

const router = Router();

router.use(requireAuth);

router.route('/').get(listApplications).post(createApplication);

router
  .route('/:id')
  .get(getApplication)
  .patch(updateApplication)
  .delete(deleteApplication);

export default router;