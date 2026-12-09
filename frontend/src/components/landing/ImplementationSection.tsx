import { LANDING } from '@/data/landing';
import { Section, SectionHeader } from '../ui/Section';
import styles from './ImplementationSection.module.css';

export function ImplementationSection() {
  const { title, intro, rows } = LANDING.implementation;

  return (
    <Section id="action" labelledBy="ac-h">
      <SectionHeader id="ac-h" title={title} description={intro} />
      {rows.map((row) => (
        <div className={styles.row} key={row.title}>
          <h3>{row.title}</h3>
          {'items' in row ? (
            <ul>{row.items.map((item) => <li key={item}>{item}</li>)}</ul>
          ) : (
            <p>{row.description}</p>
          )}
        </div>
      ))}
    </Section>
  );
}
