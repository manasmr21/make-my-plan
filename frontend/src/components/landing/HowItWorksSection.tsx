import { LANDING } from '@/data/landing';
import { Accordion } from '../ui/Accordion';
import { Button } from '../ui/Button';
import { Section, SectionHeader } from '../ui/Section';
import { LandingAccordionContent } from './LandingAccordionContent';
import styles from './HowItWorksSection.module.css';

export function HowItWorksSection() {
  const { title, intro, steps, questionsHeading, questionsIntro, questions, cta } = LANDING.process;

  return (
    <Section id="how" labelledBy="hw-h" variant="alt">
      <SectionHeader id="hw-h" title={title} description={intro} />
      <ol className={styles.steps} role="list">
        {steps.map(({ title, description }, index) => (
          <li key={title}>
            <span className={styles.number} aria-hidden="true">{index + 1}</span>
            <h3>{title}</h3>
            <p>{description}</p>
          </li>
        ))}
      </ol>
      <div className={styles.questions}>
        <div>
          <h3>{questionsHeading}</h3>
          <p className={`muted ${styles.questionsIntro}`}>{questionsIntro}</p>
        </div>
        <div>
          {questions.map((question) => (
            <Accordion key={question.title} title={question.title} defaultOpen={'defaultOpen' in question && question.defaultOpen}>
              <LandingAccordionContent copy={question} />
            </Accordion>
          ))}
        </div>
      </div>
      <div className={styles.action}>
        <Button href={cta.href} trackPlacement={cta.trackPlacement}>{cta.label}</Button>
      </div>
    </Section>
  );
}
