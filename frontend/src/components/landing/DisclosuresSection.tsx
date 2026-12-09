import { Fragment } from 'react';
import { LANDING } from '@/data/landing';
import { Accordion } from '../ui/Accordion';
import { DataTable } from '../ui/DataTable';
import { Section, SectionHeader } from '../ui/Section';
import { ComplaintTable } from './ComplaintTable';
import { LandingAccordionContent } from './LandingAccordionContent';
import styles from './DisclosuresSection.module.css';

const { title, intro, contacts, escalation, charter, complaints, legal, references } = LANDING.disclosures;
const contactColumns = contacts.columns.map((label) => ({ label }));
const contactRows = contacts.rows.map(({ role, name, phone, email, hours }) => ({
  id: role,
  cells: [role, name, <a key="phone" href={phone.href}>{phone.label}</a>, <a key="email" href={email.href}>{email.label}</a>, hours],
}));

export function DisclosuresSection() {
  return (
    <Section id="disclosures" labelledBy="ds-h" variant="alt">
      <SectionHeader id="ds-h" title={title} description={intro} />

      <div className={styles.block}>
        <h3>{contacts.title}</h3>
        <p className="muted" dangerouslySetInnerHTML={{ __html: contacts.introHtml }} />
        <DataTable className={styles.table} caption={contacts.title} visuallyHideCaption columns={contactColumns} rows={contactRows} />
        <p className="note">{contacts.office}</p>
      </div>

      <div className={styles.block}>
        <h3>{escalation.title}</h3>
        <ol className={styles.escalation} role="list">
          {escalation.steps.map(({ title, descriptionHtml }) => (
            <li key={title}>
              <b>{title}</b>
              <p dangerouslySetInnerHTML={{ __html: descriptionHtml }} />
            </li>
          ))}
        </ol>
        <p className="note">{escalation.physicalComplaints}</p>
      </div>

      <div className={styles.block}>
        <h3>{charter.title}</h3>
        <p className="muted" dangerouslySetInnerHTML={{ __html: charter.introHtml }} />
        <div className={styles.charter}>
          {charter.items.map((item) => (
            <Accordion key={item.title} title={item.title} variant="toggle" className={styles.charterPanel}>
              <LandingAccordionContent copy={item} listClassName={styles.charterList} />
            </Accordion>
          ))}
        </div>
      </div>

      <div className={styles.block}>
        <h3>{complaints.title}</h3>
        <p className="muted">{complaints.intro}</p>
        <ComplaintTable />
      </div>

      <div className={`${styles.block} ${styles.legal}`}>
        <h3>{legal.title}</h3>
        <p className={styles.warning}>{legal.warning}</p>
        {legal.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
        <dl className={styles.registration}>
          {legal.registration.map(({ title, lines }) => (
            <div key={title}>
              <dt>{title}</dt>
              <dd>
                {lines.map((line, index) => (
                  <Fragment key={line}>{index > 0 && <br />}{line}</Fragment>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className={styles.block}>
        <h3>{references.title}</h3>
        <ul className={styles.links} role="list">
          {references.links.map(({ href, label, newTab }) => (
            <li key={href}><a href={href} target={newTab ? '_blank' : undefined} rel="noopener">{label}</a></li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
