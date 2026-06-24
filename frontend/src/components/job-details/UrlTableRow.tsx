import type { UrlCheckItem } from '../../types/job.types';
import { formatDuration } from '../../utils/format';
import { StatusBadge } from '../ui/StatusBadge';

interface UrlTableRowProps {
  item: UrlCheckItem;
}

export function UrlTableRow({ item }: UrlTableRowProps) {
  return (
    <tr className={`url-table__row url-table__row--${item.status}`}>
      <td className="url-table__url">{item.url}</td>
      <td>
        <StatusBadge status={item.status} kind="url" />
      </td>
      <td className="url-table__http">{item.httpStatus ?? '—'}</td>
      <td className="url-table__error">{item.errorMessage ?? '—'}</td>
      <td className="url-table__duration">{formatDuration(item.durationMs)}</td>
    </tr>
  );
}
