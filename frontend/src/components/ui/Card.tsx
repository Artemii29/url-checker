import type { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
}

export function Card({ children, className = '' }: CardProps) {
  return <section className={`card ${className}`.trim()}>{children}</section>;
}

interface CardHeaderProps {
  title: string;
  children?: ReactNode;
}

export function CardHeader({ title, children }: CardHeaderProps) {
  return (
    <div className="card__header">
      <h2 className="card__title">{title}</h2>
      {children}
    </div>
  );
}
