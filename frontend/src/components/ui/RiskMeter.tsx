'use client';

import { useEffect, useRef, type CSSProperties } from 'react';
import { CAT, RISK_COLORS } from '@/data/policy';
import { clamp } from '@/lib/formatters';
import styles from './RiskMeter.module.css';

interface RiskMeterProps {
  score: number;
  animateFromStart?: boolean;
  color?: string;
}

export function RiskMeter({ score, animateFromStart, color }: RiskMeterProps) {
  const pin = useRef<HTMLSpanElement>(null);
  const pinPosition = clamp((score - 30) / 90 * 100, 3, 97) + '%';

  useEffect(() => {
    const pointer = pin.current;
    if (!pointer || !animateFromStart) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      pointer.dataset.started = '';
      return () => { delete pointer.dataset.started; };
    }

    let secondFrame: number | undefined;
    const firstFrame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(() => { pointer.dataset.started = ''; });
    });
    return () => {
      cancelAnimationFrame(firstFrame);
      if (secondFrame !== undefined) cancelAnimationFrame(secondFrame);
      delete pointer.dataset.started;
    };
  }, [animateFromStart]);

  const widths = CAT.map(({ min, max }) => {
    const start = min === 30 ? min : min - 0.5;
    const end = max === 120 ? max : max + 0.5;
    return `0 0 calc(${((end - start) / 90 * 100).toFixed(2)}% - 3px)`;
  });

  return (
    <div className={`${styles.meter} ${animateFromStart ? styles.animate : ''}`} style={{ color }} role="img" aria-label={`Score ${score} on a scale of 30 to 120`}>
      <span
        ref={pin} className={styles.pin}
        style={{ '--pin-position': pinPosition } as CSSProperties}
        aria-hidden="true"
      >
        {score}
      </span>
      <div className={styles.track} aria-hidden="true">
        {CAT.map(({ name }, index) => <i key={name} style={{ flex: widths[index], background: RISK_COLORS[index] }} />)}
      </div>
      <div className={styles.labels} aria-hidden="true">
        {CAT.map(({ name, min, max }, index) => (
          <span key={name} className={score >= min && score <= max ? styles.active : undefined} style={{ flex: widths[index] }}>
            {name}<br />{min}–{max}
          </span>
        ))}
      </div>
    </div>
  );
}
