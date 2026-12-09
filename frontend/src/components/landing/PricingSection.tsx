import { LANDING } from '@/data/landing';
import { Button } from '../ui/Button';
import { CheckList } from '../ui/CheckList';
import { Section, SectionHeader } from '../ui/Section';
import styles from './PricingSection.module.css';

export function PricingSection() {
  const { title, product, amount, description, cta, coverageHeading, included, paymentNote } = LANDING.pricing;

  return (
    <Section id="pricing" labelledBy="pr-h" variant="alt">
      <SectionHeader id="pr-h" title={title} solo />
      <div className={styles.price}>
        <div className={styles.summary}>
          <h3>{product}</h3>
          <p className={styles.amount}>{amount}</p>
          <p>{description}</p>
          <div className={styles.action}>
            <Button href={cta.href} variant="gold" trackPlacement={cta.trackPlacement}>{cta.label}</Button>
          </div>
        </div>
        <div className={styles.coverage}>
          <h3>{coverageHeading}</h3>
          <CheckList items={included} variant="yes" />
          <p className="note">{paymentNote}</p>
        </div>
      </div>
    </Section>
  );
}
