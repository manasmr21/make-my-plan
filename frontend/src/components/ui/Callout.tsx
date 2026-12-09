import type { ReactNode } from 'react';
import styles from './Callout.module.css';

interface CalloutProps {
  variant?: 'ok' | 'err' | 'info' | 'demo' | 'onetime';
  loading?: boolean;
  children: ReactNode;
  className?: string;
}

export function Callout({ variant = 'info', loading, children, className }: CalloutProps) {
  const role = variant === 'err' ? 'alert' : variant === 'ok' || variant === 'info' ? 'status' : undefined;

  return (
    <div className={[styles.callout, styles[variant], className].filter(Boolean).join(' ')} role={role}>
      {loading && <span className={styles.spinner} aria-hidden="true" />}
      {children}
    </div>
  );
}
