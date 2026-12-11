'use client';

import { useId, useState, type ComponentPropsWithRef, type ReactNode } from 'react';
import { inrShort } from '@/lib/formatters';
import styles from './FormFields.module.css';

interface FieldProps {
  label: ReactNode;
  hint?: ReactNode;
  error?: ReactNode;
  wide?: boolean;
  className?: string;
}

type FieldControl = Pick<ComponentPropsWithRef<'input'>, 'id' | 'aria-describedby' | 'aria-invalid'>;
type NativeProps<Tag extends 'input' | 'select' | 'textarea'> =
  Omit<ComponentPropsWithRef<Tag>, 'children' | 'className'>;

function Field({
  id,
  label,
  hint,
  error,
  wide,
  reserveHint,
  className,
  describedBy,
  invalid,
  children,
}: FieldProps & {
  id?: string;
  reserveHint?: boolean;
  describedBy?: string;
  invalid?: FieldControl['aria-invalid'];
  children: (props: FieldControl) => ReactNode;
}) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const hintId = hint == null ? undefined : fieldId + '-hint';
  const errorId = error ? fieldId + '-error' : undefined;

  return (
    <div className={[styles.field, wide && styles.wide, className].filter(Boolean).join(' ')}>
      <label htmlFor={fieldId}>{label}</label>
      {children({
        id: fieldId,
        'aria-describedby': [describedBy, hintId, errorId].filter(Boolean).join(' ') || undefined,
        'aria-invalid': error ? true : invalid,
      })}
      <div className={styles.meta} data-reserve-hint={reserveHint ? 'true' : undefined}>
        {hintId && <span className={styles.hint} id={hintId}>{hint}</span>}
        {errorId && <span className={styles.error} id={errorId}>{error}</span>}
      </div>
    </div>
  );
}

export function FieldGrid({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={[styles.grid, className].filter(Boolean).join(' ')}>{children}</div>;
}

export function TextField({
  id, label, hint, error, wide, reserveHint, className, type = 'text', 'aria-describedby': describedBy, 'aria-invalid': invalid, ...input
}: FieldProps & NativeProps<'input'> & { reserveHint?: boolean }) {
  return (
    <Field {...{ id, label, hint, error, wide, reserveHint, className, describedBy, invalid }}>
      {(control) => <input {...input} {...control} type={type} />}
    </Field>
  );
}

export function NumberField({
  money, value, defaultValue, hint, onChange, ...input
}: FieldProps & Omit<NativeProps<'input'>, 'type'> & { money?: boolean }) {
  const [localValue, setLocalValue] = useState(defaultValue);
  const number = Number.parseFloat(String(value ?? localValue ?? ''));
  const moneyHint = money && Number.isFinite(number) && number >= 1000 ? inrShort(number) : hint;

  return (
    <TextField
      inputMode="numeric"
      min={0}
      step="any"
      {...input}
      type="number"
      value={value}
      defaultValue={defaultValue}
      hint={moneyHint}
      reserveHint={money}
      onChange={(event) => {
        if (value === undefined) setLocalValue(event.currentTarget.value);
        onChange?.(event);
      }}
    />
  );
}

type SelectOption = string | readonly [value: string, label: string];

export function SelectField({
  id, label, hint, error, wide, className, 'aria-describedby': describedBy, 'aria-invalid': invalid,
  options, placeholder, ...select
}: FieldProps & NativeProps<'select'> & { options: readonly SelectOption[]; placeholder?: string }) {
  return (
    <Field {...{ id, label, hint, error, wide, className, describedBy, invalid }}>
      {(control) => (
        <select {...select} {...control}>
          {placeholder !== undefined && <option value="">{placeholder}</option>}
          {options.map((option) => {
            const [value, text] = typeof option === 'string' ? [option, option] : option;
            return <option key={value} value={value}>{text}</option>;
          })}
        </select>
      )}
    </Field>
  );
}

export function TextAreaField({
  id, label, hint, error, wide, className, 'aria-describedby': describedBy, 'aria-invalid': invalid, ...textarea
}: FieldProps & NativeProps<'textarea'>) {
  return (
    <Field {...{ id, label, hint, error, wide, className, describedBy, invalid }}>
      {(control) => <textarea {...textarea} {...control} />}
    </Field>
  );
}

export function CheckboxField({
  id, label, hint, error, wide, className, 'aria-describedby': describedBy, 'aria-invalid': invalid, ...input
}: FieldProps & Omit<NativeProps<'input'>, 'type'>) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const hintId = hint == null ? undefined : fieldId + '-hint';
  const errorId = error ? fieldId + '-error' : undefined;

  return (
    <div className={[wide && styles.wide, className].filter(Boolean).join(' ')}>
      <label className={styles.check} htmlFor={fieldId}>
        <input
          {...input}
          type="checkbox"
          id={fieldId}
          aria-invalid={error ? true : invalid}
          aria-describedby={[describedBy, hintId, errorId].filter(Boolean).join(' ') || undefined}
        />
        <span>{label}</span>
      </label>
      {hintId && <span className={styles.hint} id={hintId}>{hint}</span>}
      {errorId && <span className={styles.error} id={errorId}>{error}</span>}
    </div>
  );
}
