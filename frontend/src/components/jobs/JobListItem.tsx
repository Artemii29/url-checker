import type { JobSummary } from '../../types/job.types';
import { formatDate } from '../../utils/format';
import { StatusBadge } from '../ui/StatusBadge';

interface JobListItemProps {
  job: JobSummary;
  isActive: boolean;
  onSelect: (id: string) => void;
}

export function JobListItem({ job, isActive, onSelect }: JobListItemProps) {
  return (
    <li>
      <button
        type="button"
        className={`job-list__item ${isActive ? 'job-list__item--active' : ''}`}
        onClick={() => onSelect(job.id)}
      >
        <div className="job-list__row">
          <span className="job-list__id">{job.id.slice(0, 8)}...</span>
          <StatusBadge status={job.status} />
        </div>
        <div className="job-list__meta">
          <span>{formatDate(job.createdAt)}</span>
          <span className="job-list__stats">
            <span className="job-list__stat job-list__stat--total">{job.urlCount} URL</span>
            <span className="job-list__stat job-list__stat--success">{job.successCount}</span>
            <span className="job-list__stat job-list__stat--error">{job.errorCount}</span>
          </span>
        </div>
      </button>
    </li>
  );
}
