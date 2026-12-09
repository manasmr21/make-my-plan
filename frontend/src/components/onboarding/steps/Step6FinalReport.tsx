import Link from 'next/link';
import type { ReactNode } from 'react';
import { useOnboarding } from '@/context/OnboardingContext';
import { HEALTH, PA, TERM } from '@/data/policy';
import { calculateAdvice } from '@/lib/advice';
import { fmtDate, inr, inrShort } from '@/lib/formatters';
import { PlanDocumentButton } from '../PlanDocumentButton';
import styles from '../OnboardingWizard.module.css';

function SummaryCard({ title, value, description, plans }: {
  title: string;
  value: ReactNode;
  description: ReactNode;
  plans?: readonly string[];
}) {
  return (
    <div>
      <h3>{title}</h3>
      <b>{value}</b>
      <small>{description}</small>
      {plans && <ol>{plans.map((plan) => <li key={plan}>{plan}</li>)}</ol>}
    </div>
  );
}

export function Step6FinalReport() {
  const { d } = useOnboarding();
  const { fund, ef, hb, hcover, need, termCover, pa, cat } = calculateAdvice(d);

  return (
    <>
      <h2 className={styles.heading} tabIndex={-1}>Your Financial Plan is ready</h2>
      <p className={styles.subtitle}>Prepared on {fmtDate(d.ts?.report)} from your risk profile and the answers you gave. Download the full report for the details and the reasons behind each number.</p>
      <div className={styles.reportSummary}>
        <SummaryCard title="Emergency fund" value={inr(fund)} description={`${ef.months} months of expenses plus EMIs`} />
        <SummaryCard title="Health insurance" value={inrShort(hcover)} description="Minimum sum insured" plans={HEALTH[hb]} />
        <SummaryCard
          title="Term life insurance" value={termCover ? inrShort(termCover) : 'Nil'}
          description={termCover ? `Additional cover, rounded up from ${inr(need)}` : 'Your existing cover and assets are enough'}
          plans={termCover ? TERM.map(([plan]) => plan) : undefined}
        />
        <SummaryCard
          title="Personal accident" value={pa ? inrShort(pa) : 'Nil'}
          description={pa ? 'Minimum cover' : 'Not needed below ₹7.5 lakh income'}
          plans={pa ? PA.map(([plan]) => plan) : undefined}
        />
        <SummaryCard title="Model portfolios" value={cat?.p.join(', ') ?? '—'} description={cat && `Short, medium and long term, for your ${cat.name.toLowerCase()} profile`} />
      </div>
      <div className={styles.files}>
        <PlanDocumentButton document="report" primary>Download Financial Plan report (PDF)</PlanDocumentButton>
        <PlanDocumentButton document="Agreement">Agreement</PlanDocumentButton>
        <PlanDocumentButton document="receipt">Payment receipt</PlanDocumentButton>
      </div>
      <p className="note">The report is also sent to your email and to Artha Advisory. See <Link href="/#action">how to put your plan into action</Link>.</p>
    </>
  );
}
