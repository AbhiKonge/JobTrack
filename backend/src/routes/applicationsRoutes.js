import { Router } from 'express';
import {
  createApplication,
  deleteApplication,
  getApplication,
  listApplications,
  updateApplication,
} from '../controllers/applicationsController.js';

const router = Router();

router.route('/').get(listApplications).post(createApplication);
router
  .route('/:id')
  .get(getApplication)
  .patch(updateApplication)
  .delete(deleteApplication);

export default router;
