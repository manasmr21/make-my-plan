import type { ChangeEventHandler } from 'react';
import type { NumericInput, OnboardingData, ValidationError } from '@/types/mmp';

type FieldName<Value> = {
  [Key in keyof OnboardingData]-?: NonNullable<OnboardingData[Key]> extends Value ? Key : never;
}[keyof OnboardingData];

export type WizardError = ValidationError<keyof OnboardingData | ''>;

export interface WizardFields {
  field(name: FieldName<NumericInput>): {
    id: string;
    name: string;
    value: NumericInput;
    error?: string;
    onChange: ChangeEventHandler<HTMLInputElement | HTMLSelectElement>;
  };
  check(name: FieldName<boolean>): {
    id: string;
    name: string;
    checked: boolean;
    error?: string;
    onChange: ChangeEventHandler<HTMLInputElement>;
  };
  showErrors(errors: WizardError[]): void;
}
