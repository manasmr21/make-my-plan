import type { EmergencyFundResult } from '@/types/mmp';
import styles from './MonthsBreakdown.module.css';

export function MonthsBreakdown({ ef }: { ef: EmergencyFundResult }) {
  return (
    <div
      className={styles.months}
      role="img"
      aria-label={`${ef.months} months in total. ${ef.parts.map(({ lab, m }) => `${lab}: ${m}`).join(', ')}`}
    >
      {ef.parts.map(({ lab, m }, index) => (
        <div key={lab} className={[styles.group, !m && styles.zero].filter(Boolean).join(' ')}>
          {m > 0 && (
            <div className={styles.blocks} aria-hidden="true">
              {Array.from({ length: m }, (_, block) => <i key={block} />)}
            </div>
          )}
          <div className={styles.label}><b>{index === 0 ? m : '+' + m}</b> {lab}</div>
        </div>
      ))}
    </div>
  );
}
