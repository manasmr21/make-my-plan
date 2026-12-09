'use client';

import { useEffect, useState, type CSSProperties } from 'react';
import { CHROME, LANDING } from '@/data/landing';
import { SAMPLE } from '@/data/policy';
import { calculateAdvice } from '@/lib/advice';
import { clamp, inr, inrShort } from '@/lib/formatters';
import { BrandMark } from '../ui/BrandMark';
import { RiskMeter } from '../ui/RiskMeter';
import styles from './HeroSection.module.css';

const sample = calculateAdvice(SAMPLE);
const copy = LANDING.hero.sample;
const amounts = [sample.fund, sample.hcover, sample.termCover, sample.pa] as const;
const FIRST_ROW_DELAY = 350;
const ROW_STAGGER = 160;
const COUNT_DURATION = 900;
const LAST_ROW_FINISH = FIRST_ROW_DELAY + (amounts.length - 1) * ROW_STAGGER + COUNT_DURATION;

function animateAmount(amount: number, row: number, elapsed: number | null): number {
  if (elapsed === null) return amount;

  const progress = clamp((elapsed - FIRST_ROW_DELAY - row * ROW_STAGGER) / COUNT_DURATION, 0, 1);
  if (progress === 1) return amount;
  const eased = 1 - (1 - progress) ** 3;
  return Math.round(amount * eased / 1000) * 1000;
}

export function SampleReportCard() {
  const [elapsed, setElapsed] = useState<number | null>(null);

  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    if (motion.matches) return;

    const startedAt = performance.now();
    let frame: number;
    const stopIfReduced = () => {
      if (!motion.matches) return;
      cancelAnimationFrame(frame);
      setElapsed(null);
    };
    const tick = (time: number) => {
      const duration = Math.min(time - startedAt, LAST_ROW_FINISH);
      setElapsed(duration);
      if (duration < LAST_ROW_FINISH) frame = requestAnimationFrame(tick);
    };

    motion.addEventListener('change', stopIfReduced);
    frame = requestAnimationFrame(tick);
    return () => {
      motion.removeEventListener('change', stopIfReduced);
      cancelAnimationFrame(frame);
    };
  }, []);

  const { age, cat, score } = sample;

  return (
    <figure className={styles.report} aria-labelledby="paperCap">
      <div className={elapsed === null ? styles.paper : `${styles.paper} ${styles.animate}`}>
        <div className={styles.paperHeader}>
          <span className={styles.paperBrand}><BrandMark size={24} />{CHROME.brand.name}</span>
          <span className={styles.paperTag}>{copy.tag}</span>
        </div>
        <p className={styles.paperTitle}>{copy.title}</p>
        <p className={styles.paperMeta}>Age {age}, {copy.locationAndWork}</p>
        {cat && score !== null && (
          <>
            <div className={styles.riskLabel}><span>{copy.riskLabel}</span><b>{cat.name}, {score} of 120</b></div>
            <RiskMeter score={score} color="#14211B" animateFromStart />
          </>
        )}
        <ol className={styles.paperRows} role="list">
          {copy.rows.map(({ title, description }, index) => {
            const amount = amounts[index];
            const format = index === 0 ? inr : inrShort;
            const portfolios = cat?.p.join('  ');
            const amountText = amount === undefined ? portfolios : format(animateAmount(amount, index, elapsed));
            return (
              <li key={title} style={{ '--row-delay': `${FIRST_ROW_DELAY + ROW_STAGGER * index}ms` } as CSSProperties}>
                <div>
                  <b>{title}</b>
                  <small>{index === 0 ? `${sample.ef.months} ` : ''}{description}</small>
                </div>
                <strong aria-hidden={amount !== undefined}>{amountText}</strong>
                {amount !== undefined && <span className="sr">{format(amount)}</span>}
              </li>
            );
          })}
        </ol>
        <figcaption id="paperCap" className={styles.paperCaption}>{copy.caption}</figcaption>
      </div>
    </figure>
  );
}
