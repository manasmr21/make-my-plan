import { CFG } from '@/config/site';
import { useOnboarding } from '@/context/OnboardingContext';
import { feeBreakup } from '@/lib/advice';
import { fmtDate, inr2 } from '@/lib/formatters';
import { Button } from '../../ui/Button';
import { Callout } from '../../ui/Callout';
import { PlanDocumentButton } from '../PlanDocumentButton';
import styles from '../OnboardingWizard.module.css';

export function Step5Payment() {
  const { d, startProvider, verifyProvider, chooseDemoPayment } = useOnboarding();
  const { fee, tax, gw, total } = feeBreakup();

  return (
    <>
      <h2 className={styles.heading} tabIndex={-1}>Payment</h2>
      <p className={styles.subtitle}>Here is the full breakup of what you pay. Payment is processed by a secure payment gateway.</p>
      <dl className={styles.fee}>
        <div><dt>Make My Plan fee</dt><dd>{inr2(fee)}</dd></div>
        <div><dt>GST at {CFG.gstPct}%</dt><dd>{inr2(tax)}</dd></div>
        <div><dt>Payment gateway charges{gw ? '' : ', if any'}</dt><dd>{inr2(gw)}</dd></div>
        <div className={styles.total}><dt>Total to pay</dt><dd>{inr2(total)}</dd></div>
      </dl>
      {d.paid ? (
        <>
          <Callout variant="ok"><p><b>Payment received.</b> {fmtDate(d.ts?.pay, true)}. Reference {d.pay?.ref}.</p></Callout>
          <div className={styles.files}><PlanDocumentButton document="receipt">Download receipt (PDF)</PlanDocumentButton></div>
          <p className="note">Your receipt is also sent to your email.</p>
        </>
      ) : d.paying === 'wait' ? (
        <Callout loading>Opening the secure payment window…</Callout>
      ) : d.paying === 'demo' ? (
        <>
          <Callout><p><b>Demo mode.</b> Choose the result the payment gateway would return. This step connects to the live gateway before launch.</p></Callout>
          <div className={styles.row}>
            <Button onClick={() => chooseDemoPayment(true)}>Payment successful</Button>
            <Button variant="outline" onClick={() => chooseDemoPayment(false)}>Payment failed</Button>
          </div>
        </>
      ) : d.paymentRequestId ? (
        <>
          <Callout><p>We’re waiting for confirmation from the payment gateway.</p></Callout>
          <div className={styles.row}><Button onClick={() => verifyProvider('payment')}>Check payment status</Button></div>
        </>
      ) : (
        <>
          {d.payFail && <Callout variant="err"><p><b>Your payment did not go through.</b> No money has been taken for this attempt. You can try again.</p></Callout>}
          <div className={styles.row}><Button onClick={() => startProvider('payment')}>{d.payFail ? 'Try again' : `Pay ${inr2(total)}`}</Button></div>
        </>
      )}
    </>
  );
}
