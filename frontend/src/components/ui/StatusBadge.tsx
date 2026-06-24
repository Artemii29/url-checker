import type { JobStatus, UrlStatus } from '../../types/job.types';

const JOB_STATUS_LABELS: Record<JobStatus, string> = {
  pending: 'Ожидает',
  in_progress: 'В работе',
  completed: 'Завершено',
  cancelled: 'Отменено',
  failed: 'Ошибка',
};

const URL_STATUS_LABELS: Record<UrlStatus, string> = {
  pending: 'Ожидает',
  in_progress: 'Проверяется',
  success: 'Успех',
  error: 'Ошибка',
  cancelled: 'Отменено',
};

interface StatusBadgeProps {
  status: JobStatus | UrlStatus;
  kind?: 'job' | 'url';
}

export function StatusBadge({ status, kind = 'job' }: StatusBadgeProps) {
  const label =
    kind === 'job'
      ? JOB_STATUS_LABELS[status as JobStatus]
      : URL_STATUS_LABELS[status as UrlStatus];

  return <span className={`badge badge--${status}`}>{label}</span>;
}
