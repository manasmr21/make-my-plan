'use client';

import { useRef, useState, type KeyboardEvent } from 'react';
import { LANDING } from '@/data/landing';
import { Section, SectionHeader } from '../../ui/Section';
import { EmergencyFundTab } from './EmergencyFundTab';
import { InsuranceTab } from './InsuranceTab';
import { InvestmentsTab } from './InvestmentsTab';
import styles from './AdviceExplorer.module.css';

const { title, intro, tabListLabel, tabs } = LANDING.advice;
const panels = [InvestmentsTab, InsuranceTab, EmergencyFundTab] as const;

export function AdviceExplorerSection() {
  const [selected, setSelected] = useState(0);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  function onTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number;
    switch (event.key) {
      case 'ArrowLeft': next = (index + tabs.length - 1) % tabs.length; break;
      case 'ArrowRight': next = (index + 1) % tabs.length; break;
      case 'Home': next = 0; break;
      case 'End': next = tabs.length - 1; break;
      default: return;
    }
    event.preventDefault();
    setSelected(next);
    buttons.current[next]?.focus();
  }

  return (
    <Section id="advice" labelledBy="ad-h">
      <SectionHeader id="ad-h" title={title} description={intro} />
      <div className={styles.tabs} role="tablist" aria-label={tabListLabel}>
        {tabs.map(({ id, label, panelId }, index) => (
          <button
            key={id}
            ref={(button) => { buttons.current[index] = button; }}
            type="button"
            id={id}
            role="tab"
            aria-controls={panelId}
            aria-selected={selected === index}
            tabIndex={selected === index ? 0 : -1}
            onClick={() => setSelected(index)}
            onKeyDown={(event) => onTabKeyDown(event, index)}
          >
            {label}
          </button>
        ))}
      </div>
      {tabs.map(({ id, panelId }, index) => {
        const Panel = panels[index];

        return (
          <div key={id} role="tabpanel" id={panelId} aria-labelledby={id} hidden={selected !== index} tabIndex={0}>
            <Panel />
          </div>
        );
      })}
    </Section>
  );
}
