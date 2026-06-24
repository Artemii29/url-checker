export function formatDate(value: string): string {
  return new Date(value).toLocaleString('ru-RU');
}

export function formatDuration(ms?: number): string {
  if (ms === undefined) return '—';
  if (ms < 1000) return `${ms} мс`;
  return `${(ms / 1000).toFixed(1)} с`;
}
