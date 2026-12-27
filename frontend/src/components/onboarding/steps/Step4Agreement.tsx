import { useOnboarding } from '@/context/OnboardingContext';
import { calculateAdvice } from '@/lib/advice';
import { buildAgreementBody } from '@/lib/documents';
import { fmtDate } from '@/lib/formatters';
import { CheckboxField } from '../../ui/FormFields';
import { PlanDocumentButton } from '../PlanDocumentButton';
import type { WizardFields } from '../wizardForm';
import styles from '../OnboardingWizard.module.css';

export function Step4Agreement({ fields }: { fields: WizardFields }) {
  const { d } = useOnboarding();
  const { cat } = calculateAdvice(d);

  return (
    <>
      <h2 className={styles.heading} tabIndex={-1}>Agreement</h2>
      <p className={styles.subtitle}>Read the agreement between you and Artha Advisory. Accept the terms to continue to payment.</p>
      <div className={styles.agreement} tabIndex={0} role="region" aria-label="Agreement text">
        <p><b>Date and time:</b> {fmtDate(d.ts?.agview, true)}<br /><b>Client:</b> {d.name}<br /><b>Risk profile category:</b> {cat?.name ?? '—'}</p>
        <div dangerouslySetInnerHTML={{ __html: buildAgreementBody(d) }} />
      </div>
      <CheckboxField {...fields.check('agree')} label="I have read the agreement and agree to its terms." />
      <div className={styles.files}><PlanDocumentButton document="Agreement">Download agreement (PDF)</PlanDocumentButton></div>
    </>
  );
}
