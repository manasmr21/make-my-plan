'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { usePlanApplication } from '@/context/PlanApplicationContext';
import { useToast } from '@/context/ToastContext';
import { FIRM } from '@/data/policy';
import { calcAge } from '@/lib/formatters';
import { captureVisitSource, trackEvent } from '@/lib/tracking';
import { validateOnboardingStep, validateRiskQuestions } from '@/lib/validation';
import type { OnboardingData, ValidationError } from '@/types/mmp';
import { Button } from '../ui/Button';
import { Step1BasicDetails } from './steps/Step1BasicDetails';
import { Step2RiskProfile } from './steps/Step2RiskProfile';
import type { WizardError, WizardFields } from './wizardForm';
import styles from './OnboardingWizard.module.css';

const STEPS = [
  ['Basic details', 'PAN, date of birth, contact'],
  ['Risk profile', '15 questions and your finances'],
] as const;

export function OnboardingWizard() {
  const { d, n, ready, sending, submission, emailStatus, confirmationStatus, updateData, goBack, advance, scoreProfile, submit, retryEmail, startOver } = usePlanApplication();
  const router = useRouter();
  const showToast = useToast();
  const [errors, setErrors] = useState<WizardError[]>([]);
  const card = useRef<HTMLDivElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const summary = useRef<HTMLDivElement>(null);
  const initializedFocus = useRef(false);
  const focusRiskHeading = useRef(false);
  const trackedVisit = useRef(false);

  useEffect(() => {
    if (!ready) return;
    if (!initializedFocus.current && !submission) {
      title.current?.focus({ preventScroll: true });
    } else {
      card.current?.scrollIntoView({ block: 'start' });
      card.current?.querySelector('h2')?.focus({ preventScroll: true });
    }
    initializedFocus.current = true;
  }, [n, ready, submission]);

  useEffect(() => {
    if (!focusRiskHeading.current) return;
    focusRiskHeading.current = false;
    card.current?.querySelector('h2')?.focus();
  }, [d.scored]);

  useEffect(() => {
    // The home page handles internal visits, including the legacy hash redirect.
    const [navigation] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    if (!trackedVisit.current && navigation && new URL(navigation.name).pathname === '/apply') {
      trackedVisit.current = true;
      trackEvent('visit', captureVisitSource());
    }
  }, []);

  function clearFieldError(field: keyof OnboardingData) {
    if (errors.some(([name]) => name === field)) setErrors((current) => current.filter(([name]) => name !== field));
  }

  function showErrors(nextErrors: ValidationError<keyof OnboardingData | ''>[]) {
    setErrors(nextErrors);
    if (!nextErrors.length) return;
    const firstField = form.current?.elements.namedItem(nextErrors[0][0]);
    if (firstField instanceof HTMLElement) firstField.focus();
    else summary.current?.focus();
  }

  const fields: WizardFields = {
    field(name) {
      return {
        id: `f_${name}`,
        name,
        value: d[name] ?? '',
        error: errors.find(([field]) => field === name)?.[1],
        onChange(event) {
          const input = event.currentTarget;
          let { value } = input;
          if (name === 'pan' && input instanceof HTMLInputElement) {
            const start = input.selectionStart;
            const end = input.selectionEnd;
            value = value.toUpperCase();
            if (input.value !== value) {
              input.value = value;
              input.setSelectionRange(start, end);
            }
          }
          updateData(name === 'dob' ? { dob: value, age: calcAge(value) } : { [name]: value });
          clearFieldError(name);
        },
      };
    },
    check(name) {
      return {
        id: `f_${name}`,
        name,
        checked: Boolean(d[name]),
        error: errors.find(([field]) => field === name)?.[1],
        onChange(event) {
          updateData({ [name]: event.currentTarget.checked });
          clearFieldError(name);
        },
      };
    },
    showErrors,
  };

  function showRiskProfile() {
    const riskErrors = validateRiskQuestions(d);
    showErrors(riskErrors);
    if (riskErrors.length) return;
    focusRiskHeading.current = true;
    scoreProfile();
  }

  function showConfirmation() {
    showToast({ title: 'Application received', message: 'Check your inbox for your confirmation email.' });
    if (window.location.pathname === '/apply') router.replace('/');
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!ready || sending || submission) return;
    if (n === 1 && !d.scored) {
      showRiskProfile();
      return;
    }
    const nextErrors = validateOnboardingStep(n, d);
    showErrors(nextErrors);
    if (nextErrors.length) return;
    if (n === 0) {
      advance();
      return;
    }
    try {
      if (await submit() === 'sent') showConfirmation();
    } catch {
      showErrors([['', 'Your application could not be submitted. Please try again.']]);
    }
  }

  async function handleRetryEmail() {
    if (await retryEmail() === 'sent') showConfirmation();
  }

  const summaryText = errors.length > 1 ? `${errors.length} answers need attention. ${errors[0][1]}` : errors[0]?.[1];
  const emailUnconfirmed = !sending && (emailStatus === 'pending' || emailStatus === 'failed');

  return (
    <section className={styles.apply} aria-labelledby="apply-h">
      <div className={`wrap ${styles.layout}`}>
        <aside className={styles.sidebar}>
          <Link className={styles.back} href="/">Back to home</Link>
          <h1 id="apply-h" tabIndex={-1} ref={title}>Make my plan</h1>
          <p>Complete two steps to submit your application. Your answers are saved on this device as you go.</p>
          <ol className={styles.stepper} aria-label="Progress">
            {STEPS.map(([label, description], index) => {
              const done = Boolean(submission) || index < n;
              return (
                <li key={label} data-done={done} aria-current={!submission && index === n ? 'step' : undefined}>
                  <span className={styles.dot} aria-hidden="true">{done ? '✓' : index + 1}</span>
                  <b>{label}</b><small>{done ? 'Done' : description}</small>
                </li>
              );
            })}
          </ol>
          <p className={styles.help}>Need help? Call <a href={`tel:${FIRM.phone.replace(/[^+\d]/g, '')}`}>{FIRM.phone}</a> or email <a href={`mailto:${FIRM.email}`}>{FIRM.email}</a>, Mon–Sat, 10 AM to 6 PM.</p>
        </aside>
        <div>
          <div className={styles.mobileProgress} aria-hidden="true">
            {STEPS.map(([label], index) => <i key={label} data-active={Boolean(submission) || index <= n} />)}
          </div>
          {!submission && <p className={styles.stepCount} aria-live="polite">Step {n + 1} of {STEPS.length} · {STEPS[n][0]}</p>}
          <div className={styles.card} ref={card}>
            {submission ? (
              <>
                <h2 className={styles.heading} tabIndex={-1}>{submission === 'submitted' ? 'Application submitted' : 'Application saved'}</h2>
                <p className={styles.subtitle}>{submission === 'submitted'
                  ? 'Thank you. Your answers were sent to Artha Advisory.'
                  : 'Your answers were saved on this device.'}</p>
                {sending && <p className="note" role="status">Sending your confirmation email…</p>}
                {!sending && confirmationStatus === 'sent' && <p className="note">Check your inbox for your confirmation email.</p>}
                {!sending && (confirmationStatus === 'failed' || emailUnconfirmed) && (
                  <p className="note" role="status">{emailUnconfirmed
                    ? 'We couldn’t send a confirmation email. Please try again.'
                    : 'We couldn’t send your confirmation email. Contact us for help.'}</p>
                )}
                <div className={styles.row}>
                  {emailUnconfirmed && <Button onClick={handleRetryEmail}>Retry email</Button>}
                  <Button variant="outline" href="/">Back to home</Button>
                  <Button variant="outline" disabled={sending} onClick={startOver}>Start a new application</Button>
                </div>
              </>
            ) : (
              <form ref={form} method="post" noValidate onSubmit={handleSubmit} aria-busy={sending}>
                <fieldset className={styles.formFields} disabled={!ready || sending}>
                  {n === 0 ? <Step1BasicDetails fields={fields} /> : <Step2RiskProfile fields={fields} onScore={showRiskProfile} onChangeAnswers={() => {
                    setErrors([]);
                    focusRiskHeading.current = true;
                    updateData({ scored: false });
                  }} />}
                  <div className={styles.formError} role="alert" tabIndex={-1} ref={summary}>
                    {summaryText && (summaryText.endsWith('.') ? summaryText : summaryText + '.')}
                  </div>
                  <div className={styles.nav}>
                    {n === 1 && <Button variant="outline" onClick={() => { setErrors([]); goBack(); }}>Back</Button>}
                    {(n === 0 || d.scored) && <Button type="submit">{n === 0 ? 'Continue' : sending ? 'Submitting…' : 'Submit'}</Button>}
                  </div>
                </fieldset>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
