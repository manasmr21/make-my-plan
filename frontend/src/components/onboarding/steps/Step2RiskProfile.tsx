import { Fragment, type ReactNode } from 'react';
import { usePlanApplication } from '@/context/PlanApplicationContext';
import { HORIZON, IND_OPTS, Q, RISK_QUESTION_FIELDS } from '@/data/policy';
import { band, parseRiskAnswer, riskScore } from '@/lib/advice';
import { Accordion } from '../../ui/Accordion';
import { Button } from '../../ui/Button';
import { DataTable } from '../../ui/DataTable';
import { FieldGrid, NumberField, SelectField } from '../../ui/FormFields';
import { RiskMeter } from '../../ui/RiskMeter';
import type { WizardFields } from '../wizardForm';
import styles from '../OnboardingWizard.module.css';

const ANSWER_LABELS = 'abcde';
const TIME_RANGES = ['0 to 3 years', '3 to 7 years', 'over 7 years'];
const YES_NO = ['Yes', 'No'];

export function Step2RiskProfile({ fields, onScore, onChangeAnswers }: {
  fields: WizardFields;
  onScore: () => void;
  onChangeAnswers: () => void;
}) {
  const { d } = usePlanApplication();
  const { field } = fields;
  const answers = RISK_QUESTION_FIELDS.map((name, index) => parseRiskAnswer(d[name], index));
  const score = riskScore(answers.map((answer) => answer ?? undefined));
  const category = band(score);

  if (!d.scored || score === null || !category) {
    return (
      <>
        <h2 className={styles.heading} tabIndex={-1}>Risk profile</h2>
        <p className={styles.subtitle}>Choose the answer closest to you for each question. There are no right or wrong answers.</p>
        <p className={styles.questionCount} aria-live="polite">{answers.filter((answer) => answer !== null).length} of {Q.length} answered</p>
        <ol className={styles.questions}>
          {Q.map(([question, options], index) => {
            const name = RISK_QUESTION_FIELDS[index];
            const answer = answers[index];
            return (
              <li key={name} data-answered={answer !== null}>
                <SelectField
                  {...field(name)}
                  value={answer ?? ''}
                  label={<><span className={styles.questionNumber} aria-hidden="true">{index + 1}</span><span><span className="sr">Question {index + 1}. </span>{question}</span></>}
                  options={options.map((option, optionIndex) => [String(optionIndex + 1), `${ANSWER_LABELS[optionIndex]}) ${option}`] as const)}
                  placeholder="Select an answer"
                />
              </li>
            );
          })}
        </ol>
        <div className={styles.row}><Button onClick={onScore}>See my risk profile</Button></div>
      </>
    );
  }

  const rows: { id: string; cells: ReactNode[] }[] = Q.map(([question, options], index) => {
    const answer = answers[index] ?? 0;
    return {
      id: RISK_QUESTION_FIELDS[index],
      cells: [<Fragment key="question"><b>{index + 1}.</b> {question}<small>{ANSWER_LABELS[answer - 1]}) {options[answer - 1]}</small></Fragment>, answer * 2],
    };
  });
  rows.push({ id: 'total', cells: [<b key="label">Total</b>, <b key="score">{score}</b>] });

  return (
    <>
      <h2 className={styles.heading} tabIndex={-1}>Your risk profile</h2>
      <div className={styles.riskResult}>
        <div className={styles.score}>{score}{' '}<small>of 120</small></div>
        <div className={styles.category}>{category.name}</div>
      </div>
      <div className={styles.riskMeter}><RiskMeter score={score} /></div>
      <dl className={styles.details}>
        <dt>Characteristics</dt><dd>{category.desc}</dd>
        <dt>Investment strategy</dt><dd>{category.strategy}</dd>
      </dl>
      <div className={styles.portfolios}>
        {category.p.map((portfolio, index) => (
          <div key={portfolio}>
            <small>{HORIZON[index][0]}, {TIME_RANGES[index]}</small>
            <b>Portfolio {portfolio}</b>
          </div>
        ))}
      </div>
      <p className="note">Your score of {score} falls in the {category.name} band ({category.min} to {category.max}){category.name !== category.mmp ? `, plan category ${category.mmp}` : ''}, which selects portfolios {category.p.join(', ')}.</p>
      <Accordion title="How your score was worked out" variant="toggle">
        <DataTable
          caption="Risk profile points" visuallyHideCaption compact
          columns={[{ label: 'Question and your answer' }, { label: 'Points', numeric: true }]}
          rows={rows} activeRowId="total"
        />
      </Accordion>
      <div className={styles.changeAnswers}><Button variant="link" onClick={onChangeAnswers}>Change my answers</Button></div>
      <h3 className={styles.subheading}>A few more answers for your plan</h3>
      <p className={styles.queryHelp}>Used for your insurance and emergency fund advice. Enter 0 where something does not apply.</p>
      <h4 className={styles.queryTitle}>Insurance</h4>
      <FieldGrid>
        <NumberField {...field('inc_post')} label="Post-tax annual income (₹)" money />
        <SelectField {...field('metro')} label="Do you live in a metro city?" options={YES_NO} placeholder="Select" />
        <NumberField {...field('ret_age')} label="Planned retirement age" />
        <NumberField {...field('mexp')} label="Current monthly expenses, excluding EMIs (₹)" money />
        <NumberField {...field('loan')} label="Total loans outstanding (₹)" money />
        <NumberField {...field('cover')} label="Existing life insurance cover, excluding employer cover (₹)" money />
        <NumberField {...field('goal')} label="Total amount your dependents would need for their life goals after your demise (₹)" money wide />
        <NumberField {...field('assets')} label="Total assets (₹)" money />
      </FieldGrid>
      <h4 className={styles.queryTitle}>Emergency fund</h4>
      <FieldGrid>
        <SelectField {...field('dep')} label="Do you have dependents?" options={YES_NO} placeholder="Select" />
        <SelectField {...field('ind4')} label="Is your industry" options={IND_OPTS} placeholder="Select" />
        <SelectField {...field('src')} label="Income source" options={['Salary', 'Business']} placeholder="Select" />
        <SelectField {...field('nsrc')} label="Number of income sources" options={['1', '2', ['3', '3 or more']]} placeholder="Select" disabled={d.src === 'Business'} />
        <NumberField {...field('emi')} label="Monthly EMIs (₹)" money />
      </FieldGrid>
    </>
  );
}
