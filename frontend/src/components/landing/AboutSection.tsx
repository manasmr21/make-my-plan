import { LANDING } from '@/data/landing';
import { Section } from '../ui/Section';
import styles from './AboutSection.module.css';

export function AboutSection() {
  const { title, paragraphs, officers } = LANDING.about;
  return (
    <Section id="about" labelledBy="ab-h">
      <div className={styles.about}>
        <h2 id="ab-h">{title}</h2>
        <div className={styles.copy}>
          {paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          <div className={styles.people}>
            {officers.map(({ title, description }) => (
              <div key={title}><b>{title}</b><span>{description}</span></div>
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
}
