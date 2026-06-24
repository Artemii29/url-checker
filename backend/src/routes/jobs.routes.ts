import { Router, type Request, type Response } from 'express';
import {
  cancelJob,
  createJob,
  getJobDetails,
  listJobs,
} from '../services/job.service.js';
import type { CreateJobRequest } from '../types/job.types.js';

export const jobsRouter = Router();

jobsRouter.post('/', (req: Request, res: Response) => {
  const body = req.body as CreateJobRequest;

  if (!body || !Array.isArray(body.urls)) {
    res.status(400).json({ message: 'Field "urls" must be an array of strings' });
    return;
  }

  const result = createJob(body.urls);

  if ('error' in result) {
    res.status(400).json({ message: result.error });
    return;
  }

  res.status(201).json(result);
});

jobsRouter.get('/', (_req: Request, res: Response) => {
  res.json(listJobs());
});

jobsRouter.get('/:id', (req: Request, res: Response) => {
  const id = String(req.params.id);
  const job = getJobDetails(id);

  if (!job) {
    res.status(404).json({ message: 'Job not found' });
    return;
  }

  res.json(job);
});

jobsRouter.delete('/:id', (req: Request, res: Response) => {
  const id = String(req.params.id);
  const job = cancelJob(id);

  if (!job) {
    res.status(404).json({ message: 'Job not found' });
    return;
  }

  res.json(job);
});
