import { usePlanApplication } from '@/context/PlanApplicationContext';
import { STATES } from '@/data/policy';
import { maxDob } from '@/lib/formatters';
import { CheckboxField, FieldGrid, SelectField, TextField } from '../../ui/FormFields';
import type { WizardFields } from '../wizardForm';
import styles from '../OnboardingWizard.module.css';

export function Step1BasicDetails({ fields }: { fields: WizardFields }) {
  const { ready } = usePlanApplication();
  const { field, check } = fields;
  const { id: ageId, value: age } = field('age');

  return (
    <>
      <h2 className={styles.heading} tabIndex={-1}>Basic details</h2>
      <p className={styles.subtitle}>Enter your name exactly as it appears on your PAN card. We use these details for your application.</p>
      <FieldGrid>
        <TextField {...field('name')} label="Full name as per PAN" autoComplete="name" wide />
        <TextField {...field('pan')} className={styles.pan} label="PAN" maxLength={10} autoComplete="off" autoCapitalize="characters" spellCheck={false} placeholder="ABCDE1234F" />
        <TextField {...field('dob')} label="Date of birth" type="date" autoComplete="bday" max={ready ? maxDob() : undefined} />
        <TextField id={ageId} value={age} label="Age" hint="Worked out from your date of birth" readOnly />
        <SelectField {...field('gender')} label="Gender" options={['Male', 'Female', 'Other']} placeholder="Select" />
        <TextField {...field('fsn')} label="Father’s or spouse’s name" wide />
        <SelectField {...field('state')} label="State" options={STATES} placeholder="Select" />
        <TextField {...field('city')} label="City" autoComplete="address-level2" />
        <TextField {...field('pin')} label="Pincode" inputMode="numeric" maxLength={6} autoComplete="postal-code" />
        <TextField {...field('mobile')} label="Mobile number" type="tel" inputMode="numeric" maxLength={10} autoComplete="tel-national" hint="10 digits, without +91" />
        <TextField {...field('email')} label="Email" type="email" autoComplete="email" wide />
      </FieldGrid>
      <CheckboxField {...check('consent')} label="I agree that Artha Advisory may contact me by phone, SMS or email about Make My Plan, and may use the details I give to prepare my plan and keep the records SEBI requires." />
      <CheckboxField {...check('elig')} label="I am a resident individual, not an NRI or a corporate body. I am not looking for guaranteed returns or quick tips, and I am not retired or retiring within 10 years." />
    </>
  );
}
