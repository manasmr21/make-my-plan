import { LANDING } from '@/data/landing';
import { Accordion } from '../ui/Accordion';
import { Section } from '../ui/Section';
import { LandingAccordionContent } from './LandingAccordionContent';
import styles from './FaqSection.module.css';

export function FaqSection() {
  const { title, contactHtml, items } = LANDING.faq;

  return (
    <Section id="faqs" labelledBy="fq-h">
      <div className={styles.faq}>
        <div className={styles.contact}>
          <h2 id="fq-h">{title}</h2>
          <p dangerouslySetInnerHTML={{ __html: contactHtml }} />
        </div>
        <div>
          {items.map((item) => (
            <Accordion key={item.title} title={item.title} size="faq" defaultOpen={'defaultOpen' in item && item.defaultOpen}>
              <LandingAccordionContent copy={item} />
            </Accordion>
          ))}
        </div>
      </div>
    </Section>
  );
}
