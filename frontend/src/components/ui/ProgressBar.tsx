interface ProgressBarProps {
  current: number;
  total: number;
}

export function ProgressBar({ current, total }: ProgressBarProps) {
  const percent = total === 0 ? 0 : Math.round((current / total) * 100);

  return (
    <div className="progress">
      <div className="progress__bar" style={{ width: `${percent}%` }} />
      <span className="progress__label">{percent}%</span>
    </div>
  );
}
