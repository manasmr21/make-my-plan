import type { ReactNode } from 'react';
import styles from './Section.module.css';

interface SectionProps {
  id?: string;
  labelledBy: string;
  variant?: 'default' | 'alt' | 'dark';
  className?: string;
  children: ReactNode;
}

export function Section({ id, labelledBy, variant = 'default', className, children }: SectionProps) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={[styles.section, variant !== 'default' && styles[variant], className].filter(Boolean).join(' ')}>
      <div className="wrap">{children}</div>
    </section>
  );
}

interface SectionHeaderProps {
  id: string;
  title: ReactNode;
  description?: ReactNode;
  solo?: boolean;
  className?: string;
}

export function SectionHeader({ id, title, description, solo, className }: SectionHeaderProps) {
  return (
    <div className={[styles.header, solo && styles.solo, className].filter(Boolean).join(' ')}>
      <h2 id={id}>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  );
}
