import type { UrlCheckItem } from '../../types/job.types';
import { UrlTableRow } from './UrlTableRow';

interface UrlTableProps {
  urls: UrlCheckItem[];
}

export function UrlTable({ urls }: UrlTableProps) {
  return (
    <div className="table-wrapper">
      <table className="url-table">
        <thead>
          <tr>
            <th>URL</th>
            <th>Статус</th>
            <th>HTTP</th>
            <th>Ошибка</th>
            <th>Длительность</th>
          </tr>
        </thead>
        <tbody>
          {urls.map((item, index) => (
            <UrlTableRow key={`${index}-${item.url}`} item={item} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
