import type { JobDetails } from '../../types/job.types';
import { ProgressBar } from '../ui/ProgressBar';
import { StatusBadge } from '../ui/StatusBadge';

interface JobDetailsSummaryProps {
  details: JobDetails;
}

export function JobDetailsSummary({ details }: JobDetailsSummaryProps) {
  return (
    <div className="details-summary">
      <div className="details-summary__grid">
        <div className="details-summary__item">
          <span className="details-summary__label">ID</span>
          <code className="details-summary__value details-summary__value--mono">
            {details.id.slice(0, 8)}
          </code>
        </div>
        <div className="details-summary__item">
          <span className="details-summary__label">Статус</span>
          <StatusBadge status={details.status} />
        </div>
        <div className="details-summary__item">
          <span className="details-summary__label">Успешно</span>
          <span className="details-summary__value details-summary__value--success">
            {details.successCount}
          </span>
        </div>
        <div className="details-summary__item">
          <span className="details-summary__label">С ошибкой</span>
          <span className="details-summary__value details-summary__value--error">
            {details.errorCount}
          </span>
        </div>
        {details.cancelledCount > 0 && (
          <div className="details-summary__item">
            <span className="details-summary__label">Отменено</span>
            <span className="details-summary__value">{details.cancelledCount}</span>
          </div>
        )}
      </div>

      <div className="details-summary__progress">
        <div className="details-summary__progress-text">
          <span>Прогресс</span>
          <span className="muted">
            {details.processedCount} из {details.urlCount}
          </span>
        </div>
        <ProgressBar current={details.processedCount} total={details.urlCount} />
      </div>
    </div>
  );
}
