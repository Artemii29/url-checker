import { useIsPolling } from '../../hooks/useJobPolling';
import { useJobsStore } from '../../store/jobs.store';
import { isTerminalJobStatus } from '../../types/job.types';
import { Card, CardHeader } from '../ui/Card';
import { EmptyState } from '../ui/EmptyState';
import { Spinner } from '../ui/Spinner';
import { JobDetailsSummary } from './JobDetailsSummary';
import { UrlTable } from './UrlTable';

export function JobDetailsPanel() {
  const activeJobId = useJobsStore((state) => state.activeJobId);
  const jobDetails = useJobsStore((state) => state.jobDetails);
  const isLoadingDetails = useJobsStore((state) => state.isLoadingDetails);
  const isCancelling = useJobsStore((state) => state.isCancelling);
  const cancelActiveJob = useJobsStore((state) => state.cancelActiveJob);
  const isPolling = useIsPolling();

  if (!activeJobId) {
    return (
      <Card>
        <CardHeader title="Детали задания" />
        <EmptyState icon="📋" message="Выберите задание из списка или создайте новое" />
      </Card>
    );
  }

  if (!jobDetails && isLoadingDetails) {
    return (
      <Card>
        <CardHeader title="Детали задания" />
        <div className="loading-center">
          <Spinner />
          <p className="muted">Загрузка...</p>
        </div>
      </Card>
    );
  }

  if (!jobDetails) {
    return (
      <Card>
        <CardHeader title="Детали задания" />
        <EmptyState icon="⚠️" message="Не удалось загрузить детали" />
      </Card>
    );
  }

  const canCancel = !isTerminalJobStatus(jobDetails.status);

  return (
    <Card>
      <CardHeader title="Детали задания">
        {isPolling && (
          <span className="polling-indicator">
            <Spinner size="sm" />
            Обновление...
          </span>
        )}
      </CardHeader>

      <JobDetailsSummary details={jobDetails} />

      {canCancel && (
        <button
          className="button button--danger"
          type="button"
          onClick={() => void cancelActiveJob()}
          disabled={isCancelling}
        >
          {isCancelling ? 'Отмена...' : 'Отменить задание'}
        </button>
      )}

      <UrlTable urls={jobDetails.urls} />
    </Card>
  );
}
