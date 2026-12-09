import { useOnboarding } from '@/context/OnboardingContext';
import { fmtDate } from '@/lib/formatters';
import { Button } from '../../ui/Button';
import { Callout } from '../../ui/Callout';
import { CheckboxField } from '../../ui/FormFields';
import type { WizardFields } from '../wizardForm';
import styles from '../OnboardingWizard.module.css';

export function Step3Kyc({ fields }: { fields: WizardFields }) {
  const { d, checkKyc, chooseDemoKyc } = useOnboarding();
  const { kyc } = d;

  function fetchKyc() {
    if (!d.kc) {
      fields.showErrors([['kc', 'Tick the box to give your consent']]);
      return;
    }
    fields.showErrors([]);
    checkKyc();
  }

  return (
    <>
      <h2 className={styles.heading} tabIndex={-1}>KYC</h2>
      <p className={styles.subtitle}>SEBI requires a completed KYC before we can advise you. With your consent, we fetch it from a KYC Registration Agency (KRA) using your PAN, <b>{d.pan?.toUpperCase()}</b>.</p>
      <CheckboxField {...fields.check('kc')} label="I consent to Artha Advisory fetching my KYC records from the KRA." />
      {kyc === 'complied' && <Callout variant="ok"><p><b>KYC complied.</b> Your KYC is complete. Checked on {fmtDate(d.ts?.kyc, true)}.</p></Callout>}
      {kyc === 'checking' && <Callout loading>Checking KRA records for your PAN…</Callout>}
      {kyc === 'demo' && (
        <>
          <Callout><p><b>Demo mode.</b> Choose the response the KRA would return. This step connects to the live KRA service before launch.</p></Callout>
          <div className={styles.row}>
            <Button onClick={() => { fields.showErrors([]); chooseDemoKyc(true); }}>KYC complied</Button>
            <Button variant="outline" onClick={() => { fields.showErrors([]); chooseDemoKyc(false); }}>KYC not complied</Button>
          </div>
        </>
      )}
      {kyc === 'not' && (
        <Callout variant="err">
          <p><b>Your KYC is not complete, so the process is paused.</b></p>
          <p>Complete your KYC on the <a href="https://validate.cvlindia.com/CVLKRAVerification_V1/" target="_blank" rel="noopener">CVL KRA website</a>, then check again here.</p>
        </Callout>
      )}
      {d.kycErr && <Callout variant="err"><p>We could not reach the KRA just now. Try again in a few minutes.</p></Callout>}
      {(kyc === 'not' || kyc === 'idle' || !kyc) && <div className={styles.row}><Button onClick={fetchKyc}>{kyc === 'not' ? 'Check my KYC again' : 'Fetch my KYC'}</Button></div>}
    </>
  );
}
