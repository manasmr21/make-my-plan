import { LANDING } from '@/data/landing';
import { Button } from '../ui/Button';
import { SampleReportCard } from './SampleReportCard';
import styles from './HeroSection.module.css';

const arches = [
  'M320 820V420a80 80 0 0 1 160 0v400',
  'M260 820V420a140 140 0 0 1 280 0v400',
  'M200 820V420a200 200 0 0 1 400 0v400',
  'M140 820V420a260 260 0 0 1 520 0v400',
  'M80 820V420a320 320 0 0 1 640 0v400',
  'M20 820V420a380 380 0 0 1 760 0v400',
] as const;

export function HeroSection() {
  const { kicker, title, lead, links: [apply, explore], highlights } = LANDING.hero;

  return (
    <section className={styles.hero} id="top" aria-labelledby="hero-h">
      <svg className={styles.arches} viewBox="0 0 800 800" aria-hidden="true" focusable="false">
        <g fill="none" stroke="#C9A24B" strokeOpacity={0.16} strokeWidth={1.2}>
          {arches.map((path) => <path key={path} d={path} />)}
        </g>
      </svg>
      <div className={`wrap ${styles.heroGrid}`}>
        <div>
          <p className={styles.kicker}>{kicker}</p>
          <h1 id="hero-h"><span>{title[0]}</span>{' '}<span>{title[1]}</span></h1>
          <p className={styles.lead}>{lead}</p>
          <div className={styles.actions}>
            <Button variant="gold" href={apply.href} trackPlacement={apply.trackPlacement}>{apply.label}</Button>
            <Button variant="ghost" href={explore.href}>{explore.label}</Button>
          </div>
          <ul className={styles.facts} role="list">
            {highlights.map(({ title, description }) => (
              <li key={title}><b>{title}</b><span>{description}</span></li>
            ))}
          </ul>
        </div>
        <SampleReportCard />
      </div>
    </section>
  );
}
