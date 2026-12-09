import { LANDING } from '@/data/landing';
import { Callout } from '../ui/Callout';
import { Section } from '../ui/Section';
import { DocumentStack } from './DocumentStack';
import styles from './WhatYouReceiveSection.module.css';

export function WhatYouReceiveSection() {
  const { title, intro, documents, inside, endOfService } = LANDING.deliverables;

  return (
    <Section id="receive" labelledBy="rc-h" variant="alt">
      <div className={styles.receive}>
        <DocumentStack />
        <div>
          <h2 id="rc-h">{title}</h2>
          <p className={styles.intro}>{intro}</p>
          <dl className={styles.documents}>
            {documents.map(({ title, description }, index) => (
              <div key={title}>
                <dt><span className={styles.documentNumber} aria-hidden="true">{index + 1}</span><b>{title}</b></dt>
                <dd>{description}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <div className={styles.inside}>
        <h3>{inside.title}</h3>
        <ol role="list">
          {inside.steps.map(({ title, description }) => (
            <li key={title}><b>{title}</b><span>{description}</span></li>
          ))}
        </ol>
      </div>
      <Callout variant="onetime">{endOfService}</Callout>
    </Section>
  );
}
