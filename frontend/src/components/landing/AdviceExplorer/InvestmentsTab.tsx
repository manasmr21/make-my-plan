'use client';

import { useState } from 'react';
import { LANDING } from '@/data/landing';
import { CAT, Q } from '@/data/policy';
import { band } from '@/lib/advice';
import { Accordion } from '../../ui/Accordion';
import { DataTable } from '../../ui/DataTable';
import { RiskGauge } from './RiskGauge';
import styles from './AdviceExplorer.module.css';

const copy = LANDING.advice.investments;
const { slider } = copy;
const columns = copy.tableHeadersHtml.map((label, index) => ({
  label: <span className={styles.tableLines}>{label.replaceAll('<br>', '\n')}</span>,
  cellClassName: index >= 2 ? styles.portfolio : undefined,
}));
const riskRows = CAT.map(({ name, min, max, mmp, p }) => ({
  id: name,
  cells: [
    `${min} to ${max}`,
    <span key={name}>{name}{name !== mmp && <small>Plan category: {mmp}</small>}</span>,
    ...p,
  ],
}));

export function InvestmentsTab() {
  const [score, setScore] = useState<number>(slider.defaultValue);
  const category = band(score) ?? CAT[0];

  return (
    <div className={styles.tool}>
      <div>
        <h3>{copy.title}</h3>
        <p className="muted">{copy.intro}</p>
        <RiskGauge score={score} category={category.name} />
        <label className={styles.rangeLabel} htmlFor="rs">{slider.label}</label>
        <input
          className={styles.range}
          id="rs"
          type="range"
          min={slider.min}
          max={slider.max}
          step={slider.step}
          value={score}
          aria-valuetext={`${score}, ${category.name}`}
          aria-describedby="gDesc"
          onChange={(event) => setScore(event.currentTarget.valueAsNumber)}
        />
        <div className={styles.ticks} aria-hidden="true">
          {slider.ticks.map((tick) => <span key={tick}>{tick}</span>)}
        </div>
        <p className={`muted small ${styles.strategy}`} id="gDesc">
          {category.desc} Strategy: {category.strategy} Portfolios {category.p[0]}, {category.p[1]} and {category.p[2]}.
        </p>
      </div>
      <div>
        <DataTable
          caption={copy.tableCaption}
          visuallyHideCaption
          columns={columns}
          rows={riskRows}
          activeRowId={category.name}
        />
        <p className="note">{copy.note}</p>
        <Accordion variant="toggle" title={copy.questionsLabel} className={styles.details}>
          <div className={styles.questions}>
            {Q.map(([question, options], index) => (
              <div key={question}>
                <h4>{index + 1}. {question}</h4>
                <ul>
                  {options.map((option, optionIndex) => (
                    <li key={option}>{'abcde'[optionIndex]}) {option}: <b>{(optionIndex + 1) * 2} points</b></li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Accordion>
      </div>
    </div>
  );
}
