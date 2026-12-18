import express from 'express';
import activitiesRoutes from './routes/activitiesRoutes.js';
import applicationsRoutes from './routes/applicationsRoutes.js';
import healthRoutes from './routes/healthRoutes.js';
import interviewsRoutes from './routes/interviewsRoutes.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

const app = express();

app.use(express.json());
app.use('/api/health', healthRoutes);
app.use('/api/applications', applicationsRoutes);
app.use('/api/activities', activitiesRoutes);
app.use('/api/interviews', interviewsRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
