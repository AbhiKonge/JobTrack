import express from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import activitiesRoutes from './routes/activitiesRoutes.js';
import applicationsRoutes from './routes/applicationsRoutes.js';
import authRoutes from './routes/authRoutes.js';
import healthRoutes from './routes/healthRoutes.js';
import interviewsRoutes from './routes/interviewsRoutes.js';
import { getCorsOptions } from './config/auth.js';
import { requireTrustedOrigin } from './middleware/requireTrustedOrigin.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

const app = express();

app.use(cors(getCorsOptions()));
app.use(requireTrustedOrigin);
app.use(express.json());
app.use(cookieParser());
app.use('/api/health', healthRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/applications', applicationsRoutes);
app.use('/api/activities', activitiesRoutes);
app.use('/api/interviews', interviewsRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
