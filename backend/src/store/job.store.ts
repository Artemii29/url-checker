import type { Job } from '../types/job.types.js';

class JobStore {
  private jobs = new Map<string, Job>();

  save(job: Job): void {
    this.jobs.set(job.id, job);
  }

  get(id: string): Job | undefined {
    return this.jobs.get(id);
  }

  getAll(): Job[] {
    return Array.from(this.jobs.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );
  }

  update(id: string, updater: (job: Job) => void): Job | undefined {
    const job = this.jobs.get(id);
    if (!job) {
      return undefined;
    }
    updater(job);
    this.jobs.set(id, job);
    return job;
  }
}

export const jobStore = new JobStore();
