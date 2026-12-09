import type { ReactNode } from 'react';
import styles from './Accordion.module.css';

interface AccordionProps {
  title: ReactNode;
  children: ReactNode;
  variant?: 'chevron' | 'toggle';
  size?: 'standard' | 'faq';
  defaultOpen?: boolean;
  className?: string;
}

export function Accordion({ title, children, variant = 'chevron', size = 'standard', defaultOpen, className }: AccordionProps) {
  return (
    <details open={defaultOpen} className={[styles.accordion, styles[variant], size === 'faq' && styles.faq, className].filter(Boolean).join(' ')}>
      <summary>
        {title}
        {variant === 'toggle' && <span className={styles.indicator} aria-hidden="true" />}
      </summary>
      <div className={styles.content}>{children}</div>
    </details>
  );
}
