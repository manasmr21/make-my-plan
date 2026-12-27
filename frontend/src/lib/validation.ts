import { RISK_QUESTION_FIELDS } from '../data/policy.ts';
import type { ConsultationData, NumericInput, OnboardingData, OnboardingStep, RiskAnswers, RiskQuestionField, ValidationError } from '../types/mmp.ts';
import { parseRiskAnswer } from './advice.ts';
import { calcAge } from './formatters.ts';

const MOBILE = /^[6-9]\d{9}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateConsultation(data: ConsultationData): ValidationError<keyof ConsultationData>[] {
  const errors: ValidationError<keyof ConsultationData>[] = [];
  if (data.name.trim().length <= 1) errors.push(['name', 'Enter your full name']);
  if (!MOBILE.test(data.mobile.trim())) errors.push(['mobile', 'Enter a 10-digit mobile number']);
  if (!EMAIL.test(data.email.trim())) errors.push(['email', 'Enter an email address like name@example.com']);
  if (data.city.trim().length <= 1) errors.push(['city', 'Enter your city']);
  if (!data.need.trim()) errors.push(['need', 'Choose what you are looking for']);
  if (!data.consent) errors.push(['consent', 'Tick the box so we can contact you']);
  return errors;
}

export function validateRiskQuestions(answers: RiskAnswers): ValidationError<RiskQuestionField>[] {
  const unanswered = RISK_QUESTION_FIELDS.findIndex((field, index) => parseRiskAnswer(answers[field], index) === null);
  return unanswered === -1 ? [] : [[RISK_QUESTION_FIELDS[unanswered], `Answer question ${unanswered + 1}`]];
}

function hasValue(value: NumericInput | undefined): boolean {
  return value !== undefined && String(value).trim() !== '';
}

function isNonNegative(value: NumericInput | undefined): boolean {
  return hasValue(value) && Number.isFinite(Number(value)) && Number(value) >= 0;
}

function validateDetails(data: OnboardingData, today: Date): ValidationError<keyof OnboardingData>[] {
  const errors: ValidationError<keyof OnboardingData>[] = [];
  if ((data.name ?? '').trim().length <= 1) errors.push(['name', 'Enter your full name as per PAN']);
  if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test((data.pan ?? '').toUpperCase())) {
    errors.push(['pan', 'Enter a valid PAN, for example ABCDE1234F']);
  }
  if (Number(calcAge(data.dob, today)) < 18) {
    errors.push(['dob', 'Enter your date of birth. You must be 18 or older']);
  }
  if (!hasValue(data.gender)) errors.push(['gender', 'Select your gender']);
  if (!hasValue(data.fsn)) errors.push(['fsn', 'Enter your father’s or spouse’s name']);
  if (!hasValue(data.state)) errors.push(['state', 'Select your state']);
  if (!hasValue(data.city)) errors.push(['city', 'Enter your city']);
  if (!/^[1-9]\d{5}$/.test(data.pin ?? '')) errors.push(['pin', 'Enter a 6-digit pincode']);
  if (!MOBILE.test(data.mobile ?? '')) errors.push(['mobile', 'Enter a 10-digit mobile number starting with 6, 7, 8 or 9']);
  if (!EMAIL.test(data.email ?? '')) errors.push(['email', 'Enter an email address like name@example.com']);
  if (data.consent !== true) errors.push(['consent', 'Tick the box to agree to be contacted']);
  if (data.elig !== true) errors.push(['elig', 'Confirm the eligibility statement to continue']);
  return errors;
}

function validateFinances(data: OnboardingData): ValidationError<keyof OnboardingData>[] {
  const errors: ValidationError<keyof OnboardingData>[] = [];
  const retirementAge = Number(data.ret_age);
  const yearsLeft = retirementAge - Number(data.age);
  const validRetirement = isNonNegative(data.ret_age) && yearsLeft > 0;

  if (!isNonNegative(data.inc_post) || Number(data.inc_post) <= 0) {
    errors.push(['inc_post', 'Enter your post-tax annual income']);
  }
  if (!hasValue(data.metro)) errors.push(['metro', 'Select whether you live in a metro city']);
  if (!validRetirement) errors.push(['ret_age', 'Enter a retirement age above your current age']);
  if (!isNonNegative(data.mexp)) errors.push(['mexp', 'Enter your monthly expenses, excluding EMIs']);
  if (!isNonNegative(data.loan)) errors.push(['loan', 'Enter your total loans outstanding, or 0']);
  if (!isNonNegative(data.cover)) errors.push(['cover', 'Enter your existing life cover, or 0']);
  if (!isNonNegative(data.goal)) errors.push(['goal', 'Enter an amount, or 0']);
  if (!isNonNegative(data.assets)) errors.push(['assets', 'Enter your total assets, or 0']);
  if (!hasValue(data.dep)) errors.push(['dep', 'Select whether you have dependents']);
  if (!hasValue(data.ind4)) errors.push(['ind4', 'Select your industry']);
  if (!hasValue(data.src)) errors.push(['src', 'Select your income source']);
  if (data.src !== 'Business' && !hasValue(data.nsrc)) errors.push(['nsrc', 'Select the number of income sources']);
  if (!isNonNegative(data.emi)) errors.push(['emi', 'Enter your monthly EMIs, or 0']);
  if (validRetirement && yearsLeft <= 10) {
    errors.push(['ret_age', 'Make My Plan is not designed for people retiring within 10 years. Please use the one-on-one consultation form on the home page.']);
  }
  return errors;
}

export function validateOnboardingStep(
  step: OnboardingStep,
  data: OnboardingData,
  today = new Date(),
): ValidationError<keyof OnboardingData | ''>[] {
  switch (step) {
    case 0: return validateDetails(data, today);
    case 1: return validateFinances(data);
    case 2: return data.kyc === 'complied' ? [] : [['kc', 'Complete your KYC to continue']];
    case 3: return data.agree ? [] : [['agree', 'Accept the agreement to continue']];
    case 4: return data.paid ? [] : [['', 'Complete the payment to continue']];
    default: return [];
  }
}
