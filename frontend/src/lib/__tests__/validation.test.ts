import assert from 'node:assert/strict';
import { test } from 'node:test';

import { SAMPLE } from '../../data/policy.ts';
import type { ConsultationData, OnboardingData } from '../../types/mmp.ts';
import { validateConsultation, validateOnboardingStep, validateRiskQuestions } from '../validation.ts';

const today = new Date(2026, 11, 6);
const details: OnboardingData = {
  name: 'Ananya Example',
  pan: 'abcde1234f',
  dob: '2008-12-06',
  gender: 'Female',
  fsn: 'Example Name',
  state: 'Odisha',
  city: 'Bhubaneswar',
  pin: '759122',
  mobile: '9876543210',
  email: 'ananya@example.com',
  consent: true,
  elig: true,
};

test('validates complete basic details including a PAN entered in lowercase and an eighteenth birthday', () => {
  assert.deepEqual(validateOnboardingStep(0, details, today), []);
});

test('rejects invalid PAN, age below 18, and invalid pincode, mobile and email in form order', () => {
  const errors = validateOnboardingStep(0, {
    ...details,
    pan: 'AB123',
    dob: '2008-12-07',
    pin: '059122',
    mobile: '5987654321',
    email: 'ananya@example',
  }, today);
  assert.deepEqual(errors, [
    ['pan', 'Enter a valid PAN, for example ABCDE1234F'],
    ['dob', 'Enter your date of birth. You must be 18 or older'],
    ['pin', 'Enter a 6-digit pincode'],
    ['mobile', 'Enter a 10-digit mobile number starting with 6, 7, 8 or 9'],
    ['email', 'Enter an email address like name@example.com'],
  ]);
  assert.equal(validateOnboardingStep(0, { ...details, pin: '75912' }, today)[0][0], 'pin');
  assert.equal(validateOnboardingStep(0, { ...details, mobile: '987654321' }, today)[0][0], 'mobile');
});

test('shows the retirement eligibility message at ten years and accepts eleven years', () => {
  assert.deepEqual(validateOnboardingStep(1, { ...SAMPLE, ret_age: '37' }), [
    ['ret_age', 'Make My Plan is not designed for people retiring within 10 years. Please use the one-on-one consultation form on the home page.'],
  ]);
  assert.deepEqual(validateOnboardingStep(1, { ...SAMPLE, ret_age: '38' }), []);
  assert.deepEqual(validateOnboardingStep(1, { ...SAMPLE, ret_age: '27' }), [
    ['ret_age', 'Enter a retirement age above your current age'],
  ]);
});

test('requires positive income, accepts zero expenses and ignores income-source count for business income', () => {
  assert.deepEqual(validateOnboardingStep(1, { ...SAMPLE, inc_post: 0, mexp: -1 }), [
    ['inc_post', 'Enter your post-tax annual income'],
    ['mexp', 'Enter your monthly expenses, excluding EMIs'],
  ]);
  assert.deepEqual(validateOnboardingStep(1, { ...SAMPLE, mexp: '0', src: 'Business', nsrc: '' }), []);
  assert.deepEqual(validateOnboardingStep(1, { ...SAMPLE, nsrc: '' }), [
    ['nsrc', 'Select the number of income sources'],
  ]);
});

test('reports the first unanswered risk question and accepts a complete questionnaire', () => {
  assert.deepEqual(validateRiskQuestions({}), [['q0', 'Answer question 1']]);
  assert.deepEqual(validateRiskQuestions({ ...SAMPLE, q7: '', q12: undefined }), [['q7', 'Answer question 8']]);
  assert.deepEqual(validateRiskQuestions({ ...SAMPLE, q2: '4' }), [['q2', 'Answer question 3']]);
  assert.deepEqual(validateRiskQuestions(SAMPLE), []);
});

test('checks completed KYC, agreement and payment at their respective steps', () => {
  assert.deepEqual(validateOnboardingStep(2, {}), [['kc', 'Complete your KYC to continue']]);
  assert.deepEqual(validateOnboardingStep(3, {}), [['agree', 'Accept the agreement to continue']]);
  assert.deepEqual(validateOnboardingStep(4, {}), [['', 'Complete the payment to continue']]);
  assert.deepEqual(validateOnboardingStep(2, { kyc: 'complied' }), []);
  assert.deepEqual(validateOnboardingStep(3, { agree: true }), []);
  assert.deepEqual(validateOnboardingStep(4, { paid: true }), []);
});

test('trims consultation inputs and requires contact permission', () => {
  const consultation: ConsultationData = {
    name: ' Ananya Example ',
    mobile: ' 9876543210 ',
    email: ' ananya@example.com ',
    city: ' Bhubaneswar ',
    need: ' Something else ',
    message: '',
    consent: true,
  };
  assert.deepEqual(validateConsultation(consultation), []);
  assert.deepEqual(validateConsultation({
    name: ' ', mobile: '123', email: 'invalid', city: 'B', need: ' ', message: '', consent: false,
  }), [
    ['name', 'Enter your full name'],
    ['mobile', 'Enter a 10-digit mobile number'],
    ['email', 'Enter an email address like name@example.com'],
    ['city', 'Enter your city'],
    ['need', 'Choose what you are looking for'],
    ['consent', 'Tick the box so we can contact you'],
  ]);
});
