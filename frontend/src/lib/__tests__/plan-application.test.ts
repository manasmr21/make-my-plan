import assert from 'node:assert/strict';
import { test } from 'node:test';

import { SAMPLE } from '../../data/policy.ts';
import { buildPlanApplicationRecord } from '../tracking.ts';

test('records the two-step application without carrying over results from the old wizard', () => {
  const source = { source: 'test', medium: '', campaign: '' };
  const record = buildPlanApplicationRecord({
    ...SAMPLE, pan: 'abcde1234f', email: 'ananya@example.test', consent: true, elig: true,
    kyc: 'complied', esign: true, paid: true,
  }, source, new Date('2026-12-07T10:00:00Z'));

  assert.equal(record.register, 'A');
  assert.equal(record.kind, 'onboarding');
  assert.equal(record.at, '2026-12-07T10:00:00.000Z');
  assert.equal(record.client.pan, 'ABCDE1234F');
  assert.equal(record.email, 'ananya@example.test');
  assert.equal(record.riskProfile.score, 78);
  assert.equal(record.queries.postTaxIncome, SAMPLE.inc_post);
  assert.equal(record.consent, true);
  assert.equal(record.eligible, true);
  for (const field of ['kyc', 'agreement', 'payment', 'report', 'files']) assert.ok(!(field in record));
});
