import { LANDING } from '@/data/landing';
import { RISK_COLORS } from '@/data/policy';
import { BrandMark } from '../ui/BrandMark';
import styles from './WhatYouReceiveSection.module.css';

const AGREEMENT_LINES = [92, 80, 88, 64, 84, 72] as const;
const RISK_SEGMENTS = [23, 22, 28, 27] as const;

export function DocumentStack() {
  return (
    <div className={styles.stack} aria-hidden="true">
      {LANDING.deliverables.previewCards.map((card, index) => (
        <div className={styles.document} key={card.title}>
          <div className={styles.documentHeader}><BrandMark size={16} />{card.brand}</div>
          <h3>{card.title}</h3>
          {'signature' in card ? (
            <>
              {AGREEMENT_LINES.map((width) => <div key={width} className={styles.line} style={{ width: width + '%' }} />)}
              <span className={styles.signature}>{card.signature}</span>
            </>
          ) : (
            <>
              {index === 2 && (
                <div className={styles.riskBars}>
                  {RISK_COLORS.map((color, segment) => <i key={color} style={{ flex: RISK_SEGMENTS[segment], background: color }} />)}
                </div>
              )}
              {card.rows.map(({ label, value }) => (
                <div className={styles.documentRow} key={label}><span>{label}</span><b>{value}</b></div>
              ))}
              {index === 1 && (
                <>
                  <div className={styles.line} style={{ width: '70%', marginTop: 12 }} />
                  <div className={styles.line} style={{ width: '50%' }} />
                </>
              )}
            </>
          )}
        </div>
      ))}
    </div>
  );
}
