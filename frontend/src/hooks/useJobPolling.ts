import { useEffect } from 'react';
import { shouldPollJob, useJobsStore } from '../store/jobs.store';
import { isTerminalJobStatus } from '../types/job.types';

const POLL_INTERVAL_MS = 2000;

export function useJobPolling(): void {
  const activeJobId = useJobsStore((state) => state.activeJobId);
  const pollToken = useJobsStore((state) => state.pollToken);
  const loadJobDetails = useJobsStore((state) => state.loadJobDetails);

  useEffect(() => {
    if (!activeJobId) {
      return;
    }

    const token = pollToken;
    let cancelled = false;

    const poll = async () => {
      const details = await loadJobDetails(activeJobId, token);

      if (cancelled || !details) {
        return;
      }

      if (isTerminalJobStatus(details.status)) {
        cancelled = true;
      }
    };

    void poll();

    const intervalId = window.setInterval(() => {
      if (cancelled) {
        window.clearInterval(intervalId);
        return;
      }

      void poll();
    }, POLL_INTERVAL_MS);

    return () => {
      cancelled = true;
      window.clearInterval(intervalId);
    };
  }, [activeJobId, pollToken, loadJobDetails]);
}

export function useInitialJobsLoad(): void {
  const loadJobs = useJobsStore((state) => state.loadJobs);

  useEffect(() => {
    void loadJobs();
  }, [loadJobs]);
}

export function useIsPolling(): boolean {
  const jobDetails = useJobsStore((state) => state.jobDetails);
  const activeJobId = useJobsStore((state) => state.activeJobId);

  return activeJobId !== null && shouldPollJob(jobDetails);
}
