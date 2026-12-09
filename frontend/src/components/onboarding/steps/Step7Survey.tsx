import { CFG } from '@/config/site';
import { useOnboarding } from '@/context/OnboardingContext';
import { nameParts } from '@/lib/formatters';
import { Button } from '../../ui/Button';
import { PlanDocumentButton } from '../PlanDocumentButton';
import styles from '../OnboardingWizard.module.css';

export function Step7Survey() {
  const { d, reset } = useOnboarding();

  return (
    <>
      <h2 className={styles.heading} tabIndex={-1}>Thank you, {nameParts(d.name).first}.</h2>
      <p className={styles.subtitle}>Thank you for choosing Make My Plan. Please take two minutes to complete our customer satisfaction survey{CFG.reviewUrl ? ' and leave us a Google review' : ''}. We have also emailed you the link.</p>
      <div className={styles.files}>
        <Button href={CFG.surveyUrl}>Start the survey</Button>
        {CFG.reviewUrl && <Button href={CFG.reviewUrl} variant="outline">Leave a Google review</Button>}
        <PlanDocumentButton document="report">Download my report again</PlanDocumentButton>
      </div>
      <dl className={`${styles.details} ${styles.surveyDetails}`}>
        <dt>Your files</dt><dd>Agreement, payment receipt and Financial Plan report</dd>
        <dt>What happens next</dt><dd>Make My Plan is a one-time service. With your report delivered, Artha Advisory’s responsibility under this service ends, and you are not an active client. Revisit your plan after a big life change.</dd>
      </dl>
      <div className={styles.row}>
        <Button variant="link" onClick={() => {
          if (window.confirm('Start a new plan? This clears the answers saved on this device.')) reset();
        }}>Start a new plan on this device</Button>
      </div>
    </>
  );
}
