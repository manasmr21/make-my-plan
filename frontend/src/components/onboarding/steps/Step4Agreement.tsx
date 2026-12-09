import { useOnboarding } from '@/context/OnboardingContext';
import { calculateAdvice } from '@/lib/advice';
import { buildAgreementBody } from '@/lib/documents';
import { fmtDate } from '@/lib/formatters';
import { Button } from '../../ui/Button';
import { Callout } from '../../ui/Callout';
import { CheckboxField } from '../../ui/FormFields';
import { PlanDocumentButton } from '../PlanDocumentButton';
import type { WizardFields } from '../wizardForm';
import styles from '../OnboardingWizard.module.css';

export function Step4Agreement({ fields }: { fields: WizardFields }) {
  const { d, startProvider, verifyProvider } = useOnboarding();
  const { cat } = calculateAdvice(d);

  function sign() {
    if (!d.agree) {
      fields.showErrors([['agree', 'Tick the box to confirm you have read the agreement']]);
      return;
    }
    fields.showErrors([]);
    startProvider('esign');
  }

  return (
    <>
      <h2 className={styles.heading} tabIndex={-1}>Agreement</h2>
      <p className={styles.subtitle}>Read the agreement between you and Artha Advisory. You sign it with an Aadhaar OTP; payment comes only after you sign.</p>
      <div className={styles.agreement} tabIndex={0} role="region" aria-label="Agreement text">
        <p><b>Date and time:</b> {fmtDate(d.ts?.agview, true)}<br /><b>Client:</b> {d.name}<br /><b>Risk profile category:</b> {cat?.name ?? '—'}</p>
        <div dangerouslySetInnerHTML={{ __html: buildAgreementBody(d) }} />
      </div>
      {d.esign ? (
        <>
          <Callout variant="ok"><p><b>eSigned.</b> Your agreement carries your Aadhaar eSign ({fmtDate(d.ts?.agree, true)}) and the Principal Officer’s eSign.</p></Callout>
          <div className={styles.files}><PlanDocumentButton document="Agreement">Download agreement (PDF)</PlanDocumentButton></div>
          <p className="note">A copy is sent to your email and to Artha Advisory (contacts@arthaadvisoryia.com, co@arthaadvisoryia.com).</p>
        </>
      ) : d.esigning ? (
        <Callout loading>Connecting to the Aadhaar eSign service…</Callout>
      ) : d.esignRequestId ? (
        <>
          <Callout><p>We’re waiting for confirmation from the eSign service.</p></Callout>
          <div className={styles.row}><Button onClick={() => verifyProvider('esign')}>Check eSign status</Button></div>
        </>
      ) : (
        <>
          <CheckboxField {...fields.check('agree')} label="I have read the agreement and agree to its terms. Proceed to eSign." />
          {d.esignErr && <Callout variant="err"><p>The eSign service did not confirm your signature. Try again.</p></Callout>}
          <div className={styles.row}><Button onClick={sign}>eSign with Aadhaar OTP</Button></div>
          <p className="note">You enter your Aadhaar number and OTP on the eSign provider’s secure page, never on this site.</p>
        </>
      )}
    </>
  );
}
