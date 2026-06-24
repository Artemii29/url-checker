import { create } from 'zustand';
import * as jobsApi from '../api/jobs.api';
import type { JobDetails, JobSummary } from '../types/job.types';
import { isTerminalJobStatus } from '../types/job.types';

function parseUrlsFromText(text: string): string[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
}

function mergeJobSummary(jobs: JobSummary[], details: JobDetails): JobSummary[] {
  const summary: JobSummary = {
    id: details.id,
    createdAt: details.createdAt,
    status: details.status,
    urlCount: details.urlCount,
    successCount: details.successCount,
    errorCount: details.errorCount,
  };

  const existingIndex = jobs.findIndex((job) => job.id === details.id);
  if (existingIndex === -1) {
    return [summary, ...jobs];
  }

  const next = [...jobs];
  next[existingIndex] = summary;
  return next;
}

interface JobsState {
  jobs: JobSummary[];
  activeJobId: string | null;
  jobDetails: JobDetails | null;
  pollToken: number;

  isLoadingList: boolean;
  isCreating: boolean;
  isLoadingDetails: boolean;
  isCancelling: boolean;
  error: string | null;

  loadJobs: () => Promise<void>;
  createJobFromText: (text: string) => Promise<void>;
  setActiveJob: (id: string) => void;
  loadJobDetails: (id: string, token: number) => Promise<JobDetails | null>;
  cancelActiveJob: () => Promise<void>;
  clearError: () => void;
}

export const useJobsStore = create<JobsState>((set, get) => ({
  jobs: [],
  activeJobId: null,
  jobDetails: null,
  pollToken: 0,

  isLoadingList: false,
  isCreating: false,
  isLoadingDetails: false,
  isCancelling: false,
  error: null,

  clearError: () => set({ error: null }),

  loadJobs: async () => {
    set({ isLoadingList: true, error: null });

    try {
      const jobs = await jobsApi.fetchJobs();
      set({ jobs, isLoadingList: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to load jobs',
        isLoadingList: false,
      });
    }
  },

  createJobFromText: async (text: string) => {
    const urls = parseUrlsFromText(text);

    if (urls.length === 0) {
      set({ error: 'Введите хотя бы один URL' });
      return;
    }

    const nextToken = get().pollToken + 1;

    set({
      isCreating: true,
      error: null,
      pollToken: nextToken,
      jobDetails: null,
    });

    try {
      const { jobId } = await jobsApi.createJob(urls);

      if (get().pollToken !== nextToken) {
        return;
      }

      set({
        activeJobId: jobId,
        isCreating: false,
      });

      await get().loadJobs();

      if (get().pollToken !== nextToken || get().activeJobId !== jobId) {
        return;
      }

      await get().loadJobDetails(jobId, nextToken);
    } catch (error) {
      if (get().pollToken !== nextToken) {
        return;
      }

      set({
        error: error instanceof Error ? error.message : 'Failed to create job',
        isCreating: false,
      });
    }
  },

  setActiveJob: (id: string) => {
    const nextToken = get().pollToken + 1;

    set({
      activeJobId: id,
      pollToken: nextToken,
      jobDetails: null,
      error: null,
    });

    void get().loadJobDetails(id, nextToken);
  },

  loadJobDetails: async (id: string, token: number) => {
    if (get().pollToken !== token || get().activeJobId !== id) {
      return null;
    }

    set({ isLoadingDetails: true });

    try {
      const details = await jobsApi.fetchJobDetails(id);

      if (get().pollToken !== token || get().activeJobId !== id) {
        return null;
      }

      set((state) => ({
        jobDetails: details,
        jobs: mergeJobSummary(state.jobs, details),
        isLoadingDetails: false,
      }));

      return details;
    } catch (error) {
      if (get().pollToken !== token || get().activeJobId !== id) {
        return null;
      }

      set({
        error: error instanceof Error ? error.message : 'Failed to load job details',
        isLoadingDetails: false,
      });

      return null;
    }
  },

  cancelActiveJob: async () => {
    const { activeJobId, pollToken } = get();

    if (!activeJobId) {
      return;
    }

    set({ isCancelling: true, error: null });

    try {
      const details = await jobsApi.cancelJob(activeJobId);

      if (get().pollToken !== pollToken || get().activeJobId !== activeJobId) {
        return;
      }

      set((state) => ({
        jobDetails: details,
        jobs: mergeJobSummary(state.jobs, details),
        isCancelling: false,
      }));
    } catch (error) {
      if (get().pollToken !== pollToken || get().activeJobId !== activeJobId) {
        return;
      }

      set({
        error: error instanceof Error ? error.message : 'Failed to cancel job',
        isCancelling: false,
      });
    }
  },
}));

export function shouldPollJob(details: JobDetails | null): boolean {
  return details !== null && !isTerminalJobStatus(details.status);
}
