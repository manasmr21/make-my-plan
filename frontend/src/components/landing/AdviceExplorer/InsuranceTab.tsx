'use client';

import { useState } from 'react';
import { LANDING } from '@/data/landing';
import { ASSUMP, HEALTH, HFEAT, PA, TERM } from '@/data/policy';
import { ANNUAL_REAL_RETURN, calculateAdvice } from '@/lib/advice';
import { inr, inrShort, pct } from '@/lib/formatters';
import type { AdviceResult, YesNo } from '@/types/mmp';
import { Accordion } from '../../ui/Accordion';
import { FieldGrid, NumberField, SelectField } from '../../ui/FormFields';
import { PlanComparisonGrid } from '../../ui/PlanComparisonGrid';
import styles from './AdviceExplorer.module.css';

const copy = LANDING.advice.insurance;
const [incomeField, cityField] = copy.inputs;
const termFields = copy.termInputs;
const initialTerm = Object.fromEntries(termFields.map(({ id, defaultValue }) => [id, String(defaultValue)]));

function TermCover({ advice }: { advice: AdviceResult }) {
  const { age, ret, need, termCover, hlv, loan, goal, cover, assets } = advice;
  if (ret <= age) return <p className={`muted ${styles.retirementWarning}`}>{copy.retirementWarning}</p>;

  const amounts = [hlv, loan, goal, cover, assets, need] as const;

  return (
    <>
      <span className={styles.big}>{need > 0 ? inrShort(need) : copy.noExtraCover}</span>
      <span className={styles.bigSub}>
        {need > 0 ? `Additional cover. Round it up to ${inrShort(termCover)} when you buy.` : copy.existingCover}
      </span>
      {copy.termLedgerLabels.map((label, index) => {
        const total = index === amounts.length - 1;
        const value = total && need <= 0 ? 'Nil' : inr(amounts[index]);
        return (
          <div key={label} className={total ? `${styles.ledger} ${styles.total}` : styles.ledger}>
            <span>{label}</span><b>{value}</b>
          </div>
        );
      })}
      <p className="note">
        Working years left: {ret - age}. Assumes {pct(ASSUMP.inflation)}% inflation and {pct(ASSUMP.equity)}% long-term
        equity return, an inflation-adjusted return of {(ANNUAL_REAL_RETURN * 100).toFixed(2)}% a year.
        These are assumptions, not promised returns.
      </p>
    </>
  );
}

export function InsuranceTab() {
  const [income, setIncome] = useState(String(incomeField.defaultValue));
  const [city, setCity] = useState<YesNo>(cityField.defaultValue);
  const [term, setTerm] = useState(initialTerm);
  const advice = calculateAdvice({
    age: Math.max(0, Number(term.x_age) || 0),
    inc_post: income,
    metro: city,
    ret_age: term.x_ret,
    mexp: term.x_exp,
    loan: term.x_loan,
    goal: term.x_goal,
    cover: term.x_cov,
    assets: term.x_ast,
  });
  const higherIncome = advice.inc > 1500000;

  return (
    <>
      <div className={styles.tool}>
        <div>
          <h3>{copy.title}</h3>
          <p className="muted">{copy.intro}</p>
          <FieldGrid>
            <NumberField id={incomeField.id} label={incomeField.label} money={incomeField.money} value={income}
              onChange={(event) => setIncome(event.currentTarget.value)} />
            <SelectField id={cityField.id} label={cityField.label} options={cityField.options} value={city}
              onChange={(event) => setCity(event.currentTarget.value === 'Yes' ? 'Yes' : 'No')} />
          </FieldGrid>
          <p className={styles.subheading}>{copy.termHeading}</p>
          <FieldGrid>
            {termFields.map((field) => (
              <NumberField
                key={field.id}
                id={field.id}
                label={field.label}
                money={'money' in field && field.money}
                wide={'wide' in field && field.wide}
                value={term[field.id]}
                onChange={(event) => {
                  const value = event.currentTarget.value;
                  setTerm((previous) => ({ ...previous, [field.id]: value }));
                }}
              />
            ))}
          </FieldGrid>
        </div>
        <div className={styles.results} aria-live="polite">
          <div className={styles.card}>
            <h4>{copy.resultHeadings[0]}</h4>
            <span className={styles.big}>{inrShort(advice.hcover)}</span>
            <span className={styles.bigSub}>
              Minimum sum insured for income {higherIncome ? 'above' : 'up to'} ₹15 lakh in a {advice.metro ? 'metro' : 'non-metro'} city
            </span>
            <p className={`${styles.subheading} ${styles.plansLabel}`}>{copy.plansLabel}</p>
            <ol className={styles.planList}>{HEALTH[advice.hb].map((plan) => <li key={plan}>{plan}</li>)}</ol>
          </div>
          <div className={styles.card}>
            <h4>{copy.resultHeadings[1]}</h4>
            <TermCover advice={advice} />
          </div>
          <div className={styles.card}>
            <h4>{copy.resultHeadings[2]}</h4>
            <span className={styles.big}>{advice.pa ? inrShort(advice.pa) : 'Nil'}</span>
            <span className={styles.bigSub}>
              {advice.pa
                ? `Minimum cover for income ${higherIncome ? 'above ₹15 lakh' : 'from ₹7.5 lakh to ₹15 lakh'}`
                : copy.noAccidentCover}
            </span>
          </div>
        </div>
      </div>
      <Accordion variant="toggle" title={copy.featuresHeading} className={styles.details}>
        <ul className={styles.features}>{HFEAT.map((feature) => <li key={feature}>{feature}</li>)}</ul>
      </Accordion>
      <p className={styles.subheading}>{copy.termPlansHeading}</p>
      <PlanComparisonGrid plans={TERM} />
      <p className={styles.subheading}>{copy.accidentPlansHeading}</p>
      <PlanComparisonGrid plans={PA} />
      <p className="note">{copy.disclaimer}</p>
    </>
  );
}
