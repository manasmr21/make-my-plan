import assert from 'node:assert/strict';
import { test } from 'node:test';

import { SAMPLE } from '../../data/policy.ts';
import type { OnboardingData } from '../../types/mmp.ts';
import { buildAgreementHTML, buildReceiptHTML, buildReportHTML } from '../documents.ts';
import { buildRegisterB } from '../tracking.ts';

const completedPlan: OnboardingData = { ...SAMPLE, kyc: 'complied', agree: true, ts: { agree: "2026-12-27T10:00:00Z" }, paid: true };
const source = { source: 'test', medium: '', campaign: '' };
const demoWatermark = /<body class="demo">/;

test('keeps Phase 5 saved results and new demo results marked as demo', () => {
  const demo: OnboardingData = {
    ...completedPlan, providerResults: { kyc: 'demo', payment: 'demo' },
  };
  for (const data of [completedPlan, demo]) {
    assert.match(buildAgreementHTML(data), demoWatermark);
    assert.match(buildReceiptHTML(data), demoWatermark);
    assert.match(buildReportHTML(data), demoWatermark);

    const record = buildRegisterB(data, source);
    assert.ok('live' in record.payment);
    assert.deepEqual([record.kyc.live, record.payment.live], [false, false]);
  }
});

test('uses each actual result in mixed mode and watermarks the report until both providers are live', () => {
  const mixed: OnboardingData = {
    ...completedPlan, providerResults: { kyc: 'demo', payment: 'live' },
  };
  assert.match(buildAgreementHTML(mixed), demoWatermark);
  assert.doesNotMatch(buildReceiptHTML(mixed), demoWatermark);
  assert.match(buildReportHTML(mixed), demoWatermark);

  const record = buildRegisterB(mixed, source);
  assert.ok('live' in record.payment);
  assert.deepEqual([record.kyc.live, record.payment.live], [false, true]);

  const live: OnboardingData = {
    ...completedPlan, providerResults: { kyc: 'live', payment: 'live' },
  };
  assert.equal(record.agreement.acceptedAt, mixed.ts?.agree);
  assert.doesNotMatch(buildAgreementHTML(live), demoWatermark);
  assert.match(buildAgreementHTML({ ...live, agree: false }), /Pending acceptance/);
  assert.doesNotMatch(buildReportHTML(live), demoWatermark);
  assert.match(buildReportHTML({ ...live, paid: false }), demoWatermark);
});
