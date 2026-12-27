import { LANDING } from '@/data/landing';
import { Button } from '../ui/Button';
import { Section, SectionHeader } from '../ui/Section';
import styles from './HowItWorksSection.module.css';

export function HowItWorksSection() {
  const { title, steps, questionsHeading, questionsSummary, cta } = LANDING.process;

  return (
    <Section id="how" labelledBy="hw-h">
      <SectionHeader id="hw-h" title={title} solo />
      <ol className={styles.steps} role="list">
        {steps.map(({ title, description }, index) => (
          <li key={title}>
            <span className={styles.number} aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
            <h3>{title}</h3>
            <p>{description}</p>
          </li>
        ))}
      </ol>
      <div className={styles.questions}>
        <h3>{questionsHeading}</h3>
        <p className="muted">{questionsSummary}</p>
      </div>
      <div className={styles.action}>
        <Button href={cta.href} trackPlacement={cta.trackPlacement}>{cta.label}</Button>
      </div>
    </Section>
  );
}
