import Link from 'next/link';
import { LANDING } from '@/data/landing';
import { CheckList } from '../ui/CheckList';
import { Section, SectionHeader } from '../ui/Section';
import styles from './WhoItsForSection.module.css';

export function WhoItsForSection() {
  const { title, intro, suitable, unsuitable, consultation, purpose, principles } = LANDING.audience;

  return (
    <Section id="for-you" labelledBy="fy-h">
      <SectionHeader id="fy-h" title={title} description={intro} />
      <div className={styles.fit}>
        <div>
          <h3 className={`${styles.fitTab} ${styles.fitTabYes}`}>{suitable.title}</h3>
          <CheckList items={suitable.items} variant="yes" />
        </div>
        <div>
          <h3 className={`${styles.fitTab} ${styles.fitTabNo}`}>{unsuitable.title}</h3>
          <CheckList items={unsuitable.items} variant="no" />
          <p className={styles.consultation}>
            {consultation.prompt} <Link href={consultation.href}>{consultation.label}</Link>.
          </p>
        </div>
      </div>
      <div className={styles.purpose}>
        <p className={styles.purposeLabel}>{purpose.title}</p>
        <p className={styles.purposeQuote}>{purpose.description}</p>
      </div>
      <div className={styles.principles}>
        {principles.map(({ title, description }) => (
          <div key={title}><b>{title}</b><span>{description}</span></div>
        ))}
      </div>
    </Section>
  );
}
