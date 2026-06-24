import pLimit from 'p-limit';
import { v4 as uuidv4 } from 'uuid';
import { jobStore } from '../store/job.store.js';
import type {
  CreateJobResponse,
  Job,
  JobDetails,
  JobSummary,
  UrlCheckItem,
} from '../types/job.types.js';
import { checkUrlWithDelay } from './url-checker.service.js';

const CONCURRENCY_PER_JOB = 5;

function isTerminalUrlStatus(status: UrlCheckItem['status']): boolean {
  return status === 'success' || status === 'error' || status === 'cancelled';
}

function countByStatus(urls: UrlCheckItem[]) {
  return {
    successCount: urls.filter((u) => u.status === 'success').length,
    errorCount: urls.filter((u) => u.status === 'error').length,
    cancelledCount: urls.filter((u) => u.status === 'cancelled').length,
    processedCount: urls.filter((u) => isTerminalUrlStatus(u.status)).length,
  };
}

function toSummary(job: Job): JobSummary {
  const stats = countByStatus(job.urls);

  return {
    id: job.id,
    createdAt: job.createdAt,
    status: job.status,
    urlCount: job.urls.length,
    successCount: stats.successCount,
    errorCount: stats.errorCount,
  };
}

function toDetails(job: Job): JobDetails {
  const stats = countByStatus(job.urls);

  return {
    id: job.id,
    createdAt: job.createdAt,
    status: job.status,
    urlCount: job.urls.length,
    processedCount: stats.processedCount,
    successCount: stats.successCount,
    errorCount: stats.errorCount,
    cancelledCount: stats.cancelledCount,
    urls: job.urls,
  };
}

function normalizeUrls(rawUrls: string[]): string[] {
  return rawUrls
    .map((url) => url.trim())
    .filter((url) => url.length > 0);
}

function isValidUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

async function processUrl(jobId: string, urlIndex: number): Promise<void> {
  const job = jobStore.get(jobId);
  if (!job) {
    return;
  }

  const initialItem = job.urls[urlIndex];
  if (initialItem.status === 'cancelled') {
    return;
  }

  if (job.cancelled && initialItem.status === 'pending') {
    jobStore.update(jobId, (current) => {
      current.urls[urlIndex].status = 'cancelled';
    });
    finalizeJobIfDone(jobId);
    return;
  }

  const startedAt = new Date().toISOString();

  jobStore.update(jobId, (current) => {
    current.urls[urlIndex].status = 'in_progress';
    current.urls[urlIndex].startedAt = startedAt;
  });

  const result = await checkUrlWithDelay(job.urls[urlIndex].url);

  const afterCheckJob = jobStore.get(jobId);
  if (!afterCheckJob) {
    return;
  }

  const finishedAt = new Date().toISOString();
  const started = afterCheckJob.urls[urlIndex].startedAt ?? startedAt;

  jobStore.update(jobId, (job) => {
    const item = job.urls[urlIndex];
    if (item.status === 'cancelled') {
      return;
    }

    item.status = result.success ? 'success' : 'error';
    item.httpStatus = result.httpStatus;
    item.errorMessage = result.errorMessage;
    item.finishedAt = finishedAt;
    item.durationMs = new Date(finishedAt).getTime() - new Date(started).getTime();
  });

  finalizeJobIfDone(jobId);
}

function finalizeJobIfDone(jobId: string): void {
  jobStore.update(jobId, (job) => {
    const allDone = job.urls.every((url) => isTerminalUrlStatus(url.status));
    if (!allDone) {
      return;
    }

    if (job.cancelled) {
      job.status = 'cancelled';
      return;
    }

    job.status = 'completed';
  });
}

async function runJob(jobId: string): Promise<void> {
  const job = jobStore.get(jobId);
  if (!job) {
    return;
  }

  jobStore.update(jobId, (current) => {
    if (!current.cancelled) {
      current.status = 'in_progress';
    }
  });

  const limit = pLimit(CONCURRENCY_PER_JOB);
  const tasks = job.urls.map((_, index) =>
    limit(() => processUrl(jobId, index)),
  );

  try {
    await Promise.all(tasks);
  } catch {
    jobStore.update(jobId, (current) => {
      if (current.status !== 'cancelled') {
        current.status = 'failed';
      }
    });
  }
}

export function createJob(rawUrls: string[]): CreateJobResponse | { error: string } {
  const urls = normalizeUrls(rawUrls);

  if (urls.length === 0) {
    return { error: 'At least one URL is required' };
  }

  const invalidUrl = urls.find((url) => !isValidUrl(url));
  if (invalidUrl) {
    return { error: `Invalid URL: ${invalidUrl}` };
  }

  const job: Job = {
    id: uuidv4(),
    createdAt: new Date().toISOString(),
    status: 'pending',
    cancelled: false,
    urls: urls.map((url) => ({
      url,
      status: 'pending',
    })),
  };

  jobStore.save(job);
  void runJob(job.id);

  return { jobId: job.id };
}

export function listJobs(): JobSummary[] {
  return jobStore.getAll().map(toSummary);
}

export function getJobDetails(id: string): JobDetails | undefined {
  const job = jobStore.get(id);
  if (!job) {
    return undefined;
  }
  return toDetails(job);
}

export function cancelJob(id: string): JobDetails | undefined {
  const job = jobStore.get(id);
  if (!job) {
    return undefined;
  }

  if (job.status === 'completed' || job.status === 'cancelled' || job.status === 'failed') {
    return toDetails(job);
  }

  jobStore.update(id, (current) => {
    current.cancelled = true;
    current.status = 'cancelled';

    for (const item of current.urls) {
      if (item.status === 'pending') {
        item.status = 'cancelled';
      }
    }
  });

  finalizeJobIfDone(id);

  const updated = jobStore.get(id);
  return updated ? toDetails(updated) : undefined;
}
