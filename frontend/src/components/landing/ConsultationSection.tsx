'use client';

import { useLayoutEffect, useRef, useState, type FormEvent } from 'react';
import { LANDING } from '@/data/landing';
import { buildConsultationRecord, captureVisitSource, saveRegisterA, trackEvent } from '@/lib/tracking';
import { validateConsultation } from '@/lib/validation';
import type { ConsultationData, ValidationError } from '@/types/mmp';
import { Button } from '../ui/Button';
import { CheckList } from '../ui/CheckList';
import { CheckboxField, FieldGrid, SelectField, TextAreaField, TextField } from '../ui/FormFields';
import { Section } from '../ui/Section';
import styles from './ConsultationSection.module.css';

const copy = LANDING.consultation;
const [needPlaceholder, ...needOptions] = copy.needs;
type ConsultationError = ValidationError<keyof ConsultationData>;

function readConsultation(form: HTMLFormElement): ConsultationData {
  const fields = new FormData(form);
  const text = (field: keyof ConsultationData) => String(fields.get(field) ?? '');

  return {
    name: text('name'),
    mobile: text('mobile'),
    email: text('email'),
    city: text('city'),
    need: text('need'),
    message: text('message'),
    consent: fields.has('consent'),
  };
}

export function ConsultationSection() {
  const [errors, setErrors] = useState<ConsultationError[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const sending = useRef(false);
  const form = useRef<HTMLFormElement>(null);
  const success = useRef<HTMLDivElement>(null);
  const fieldErrors = Object.fromEntries(errors);

  useLayoutEffect(() => {
    if (submitted) {
      success.current?.focus();
    } else if (errors.length) {
      const field = form.current?.elements.namedItem(errors[0][0]);
      if (field instanceof HTMLElement) field.focus();
    }
  }, [errors, submitted]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current) return;

    const details = readConsultation(event.currentTarget);
    const validationErrors = validateConsultation(details);
    setErrors(validationErrors);
    if (validationErrors.length) return;

    sending.current = true;
    const source = captureVisitSource();
    saveRegisterA(buildConsultationRecord(details, source));
    trackEvent('consultation_submitted', source);
    setSubmitted(true);
  }

  return (
    <Section id="consult" labelledBy="cs-h" variant="dark" className={styles.consultation}>
      <div className={styles.grid}>
        <div>
          <h2 id="cs-h">{copy.title}</h2>
          <p className={styles.lead}>{copy.intro}</p>
          <CheckList items={copy.audience} variant="yes" onDark />
        </div>
        <div className={styles.formBox}>
          {submitted ? (
            <div id="cfOk" ref={success} tabIndex={-1} className={styles.success}>
              <h3>{copy.success.title}</h3>
              <p className="muted">{copy.success.description}</p>
            </div>
          ) : (
            <form id="cf" ref={form} method="post" noValidate aria-describedby="cfNote" onSubmit={submit}>
              <FieldGrid>
                <TextField id="c_name" name="name" label={copy.fields.name} autoComplete="name" error={fieldErrors.name} />
                <TextField
                  id="c_mob" name="mobile" label={copy.fields.mobile} type="tel" inputMode="numeric"
                  maxLength={10} autoComplete="tel-national" hint={copy.mobileHint} error={fieldErrors.mobile}
                />
                <TextField id="c_mail" name="email" label={copy.fields.email} type="email" autoComplete="email" error={fieldErrors.email} />
                <TextField id="c_city" name="city" label={copy.fields.city} autoComplete="address-level2" error={fieldErrors.city} />
                <SelectField id="c_need" name="need" label={copy.fields.need} wide placeholder={needPlaceholder}
                  options={needOptions} error={fieldErrors.need} />
                <TextAreaField id="c_msg" name="message" label={copy.fields.message} wide maxLength={copy.messageLimit} />
              </FieldGrid>
              <CheckboxField id="c_ok" name="consent" label={copy.fields.consent} error={fieldErrors.consent} />
              <div className={styles.action}>
                <Button type="submit">{copy.submitLabel}</Button>
              </div>
              <p className="note" id="cfNote">{copy.privacyNote}</p>
            </form>
          )}
        </div>
      </div>
    </Section>
  );
}
