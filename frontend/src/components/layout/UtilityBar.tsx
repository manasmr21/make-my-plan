'use client';

import { useDisplaySettings } from '@/context/DisplaySettingsContext';
import { CHROME } from '@/data/landing';
import { FIRM } from '@/data/policy';
import styles from './UtilityBar.module.css';

export function UtilityBar() {
  const { size, isDark, setSize, setTheme } = useDisplaySettings();

  return (
    <div className={styles.util}>
      <div className={`wrap ${styles.inner}`}>
        <ul className={styles.registration}>
          <li>{CHROME.utilityRegistration[0]}</li>
          <li>Reg. No. <b>{FIRM.regNo}</b></li>
          <li>BSE Enlistment No. <b>{FIRM.bse}</b></li>
        </ul>
        <div className={styles.settings} role="group" aria-label="Display settings">
          <span>{CHROME.displayLabel}</span>
          {CHROME.displaySizes.map(({ value, label, ariaLabel }) => (
            <button
              key={value}
              type="button"
              data-fs={value}
              aria-pressed={size === value}
              aria-label={ariaLabel}
              onClick={() => setSize(value)}
            >
              {label}
            </button>
          ))}
          <button type="button" aria-pressed={isDark} onClick={() => setTheme(isDark ? 'light' : 'dark')}>
            {CHROME.themeLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
