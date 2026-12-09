import { LANDING } from '@/data/landing';
import { RISK_COLORS } from '@/data/policy';
import styles from './AdviceExplorer.module.css';

const ANGLE_STOPS = [0, 0.2278, 0.45, 0.7278, 1] as const;
const ARC_GAP = 0.006;
const RADIUS = 118;
const CENTER = 150;
const { gaugeTitle, slider } = LANDING.advice.investments;

function point(fraction: number) {
  const angle = Math.PI * (1 - fraction);
  return `${(CENTER + RADIUS * Math.cos(angle)).toFixed(1)} ${(CENTER - RADIUS * Math.sin(angle)).toFixed(1)}`;
}

export function RiskGauge({ score, category }: { score: number; category: string }) {
  const angle = -90 + (score - slider.min) / (slider.max - slider.min) * 180;
  return (
    <div className={styles.gaugeBox}>
      <svg className={styles.gauge} viewBox="0 0 300 182" role="img" aria-labelledby="gTitle">
        <title id="gTitle">{gaugeTitle}</title>
        <g fill="none" strokeWidth={24}>
          {RISK_COLORS.map((color, index) => {
            const start = point(ANGLE_STOPS[index] + ARC_GAP);
            const end = point(ANGLE_STOPS[index + 1] - ARC_GAP);
            return <path key={color} d={`M${start}A${RADIUS} ${RADIUS} 0 0 1 ${end}`} stroke={color} />;
          })}
        </g>
        <g className={styles.needle} style={{ transform: `rotate(${angle}deg)` }}>
          <line x1="150" y1="150" x2="150" y2="54" stroke="currentColor" strokeWidth={5} strokeLinecap="round" />
          <circle cx="150" cy="150" r="10" fill="currentColor" />
        </g>
        <text x="32" y="178" textAnchor="middle">{slider.min}</text>
        <text x="268" y="178" textAnchor="middle">{slider.max}</text>
      </svg>
      <div className={styles.gaugeRead} aria-live="polite">
        <b>{score}</b><span>{category}</span>
      </div>
    </div>
  );
}
