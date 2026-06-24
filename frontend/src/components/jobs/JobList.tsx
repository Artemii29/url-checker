import { useJobsStore } from '../../store/jobs.store';
import { Card, CardHeader } from '../ui/Card';
import { EmptyState } from '../ui/EmptyState';
import { Spinner } from '../ui/Spinner';
import { JobListItem } from './JobListItem';

export function JobList() {
  const jobs = useJobsStore((state) => state.jobs);
  const activeJobId = useJobsStore((state) => state.activeJobId);
  const isLoadingList = useJobsStore((state) => state.isLoadingList);
  const setActiveJob = useJobsStore((state) => state.setActiveJob);
  const loadJobs = useJobsStore((state) => state.loadJobs);

  return (
    <Card>
      <CardHeader title="Задания">
        <button
          className="button button--ghost"
          type="button"
          onClick={() => void loadJobs()}
          disabled={isLoadingList}
        >
          {isLoadingList ? <Spinner size="sm" /> : 'Обновить'}
        </button>
      </CardHeader>

      {jobs.length === 0 ? (
        <EmptyState icon="📭" message="Заданий пока нет" />
      ) : (
        <ul className="job-list">
          {jobs.map((job) => (
            <JobListItem
              key={job.id}
              job={job}
              isActive={job.id === activeJobId}
              onSelect={setActiveJob}
            />
          ))}
        </ul>
      )}
    </Card>
  );
}
