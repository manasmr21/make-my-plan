'use client';

import { useState } from 'react';
import { LANDING } from '@/data/landing';
import { IND_OPTS } from '@/data/policy';
import { calculateAdvice } from '@/lib/advice';
import { inr } from '@/lib/formatters';
import type { IncomeSource, Industry, YesNo } from '@/types/mmp';
import { DataTable } from '../../ui/DataTable';
import { FieldGrid, NumberField, SelectField } from '../../ui/FormFields';
import { MonthsBreakdown } from '../../ui/MonthsBreakdown';
import styles from './AdviceExplorer.module.css';

const copy = LANDING.advice.emergency;
const [dependents, industry, income, count, expenses, emis] = copy.inputs;
const columns = copy.tableHeaders.map((label) => ({ label }));
const rules = [{
  id: 'months',
  cells: copy.rulesHtml.map((rule) => <span className={styles.tableLines} key={rule}>{rule.replaceAll('<br>', '\n')}</span>),
}];

export function EmergencyFundTab() {
  const [dep, setDep] = useState<YesNo>(dependents.defaultValue);
  const [ind4, setIndustry] = useState<Industry>(industry.defaultValue);
  const [src, setSource] = useState<IncomeSource>(income.defaultValue);
  const [nsrc, setCount] = useState<string>(count.defaultValue);
  const [mexp, setExpenses] = useState(String(expenses.defaultValue));
  const [emi, setEmis] = useState(String(emis.defaultValue));
  const { ef, fund, outflow } = calculateAdvice({ dep, ind4, src, nsrc, mexp, emi });

  return (
    <>
      <div className={styles.tool}>
        <div>
          <h3>{copy.title}</h3>
          <p className="muted">{copy.intro}</p>
          <FieldGrid>
            <SelectField id={dependents.id} label={dependents.label} options={dependents.options} value={dep}
              onChange={(event) => setDep(event.currentTarget.value === 'Yes' ? 'Yes' : 'No')} />
            <SelectField id={industry.id} label={industry.label} options={IND_OPTS} value={ind4}
              onChange={(event) => setIndustry(event.currentTarget.value as Industry)} />
            <SelectField id={income.id} label={income.label} options={income.options} value={src}
              onChange={(event) => setSource(event.currentTarget.value === 'Business' ? 'Business' : 'Salary')} />
            <SelectField id={count.id} label={count.label} options={count.options} value={nsrc} disabled={src === 'Business'}
              onChange={(event) => setCount(event.currentTarget.value)} />
            <NumberField id={expenses.id} label={expenses.label} value={mexp} money={expenses.money}
              onChange={(event) => setExpenses(event.currentTarget.value)} />
            <NumberField id={emis.id} label={emis.label} hint={emis.hint} value={emi} money={emis.money}
              onChange={(event) => setEmis(event.currentTarget.value)} />
          </FieldGrid>
        </div>
        <div className={styles.results} aria-live="polite">
          <div className={styles.card}>
            <h4>{copy.resultHeading}</h4>
            <span className={styles.big}>{inr(fund)}</span>
            <span className={styles.bigSub}>{ef.months} months × {inr(outflow)} a month (expenses plus EMIs)</span>
            <MonthsBreakdown ef={ef} />
            <p className="note">{copy.resultNote}</p>
          </div>
        </div>
      </div>
      <DataTable className={styles.fundTable} caption={copy.tableCaption} columns={columns} rows={rules} />
    </>
  );
}
