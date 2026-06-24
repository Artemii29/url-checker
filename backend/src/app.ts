import cors from 'cors';
import express from 'express';
import { jobsRouter } from './routes/jobs.routes.js';

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.use('/api/jobs', jobsRouter);

  return app;
}
