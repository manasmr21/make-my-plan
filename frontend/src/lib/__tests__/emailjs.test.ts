import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { test } from 'node:test';

import { EMAILJS_RECIPIENT } from '../../config/emailjs.ts';
import { FIRM, SAMPLE } from '../../data/policy.ts';
import type { EmailJsConfig, EmailTemplateParams, EmailTransport } from '../../types/emailjs.ts';
import type { ConsultationData } from '../../types/mmp.ts';
import {
  buildConsultationEmailParams,
  buildMakeMyPlanEmailParams,
  maskPan,
  sendConsultationEmail,
  sendEmail,
  sendMakeMyPlanEmail,
} from '../emailjs.ts';

const CONFIG_KEYS = [
  'NEXT_PUBLIC_EMAILJS_SERVICE_ID',
  'NEXT_PUBLIC_EMAILJS_PUBLIC_KEY',
  'NEXT_PUBLIC_EMAILJS_TEMPLATE_ID',
  'NEXT_PUBLIC_EMAILJS_CONSULTATION_TEMPLATE_ID',
  'NEXT_PUBLIC_EMAILJS_TO_EMAIL',
] as const;

function readConfig(overrides: Partial<Record<(typeof CONFIG_KEYS)[number], string>> = {}) {
  const env = { ...process.env };
  for (const key of CONFIG_KEYS) delete env[key];

  const moduleUrl = new URL('../../config/emailjs.ts', import.meta.url).href;
  const script = `
    import { EMAILJS_CFG, EMAILJS_RECIPIENT, isEmailJsConfigured, isEmailTemplateReady, resolveEmailTemplateId }
      from ${JSON.stringify(moduleUrl)};
    process.stdout.write(JSON.stringify({
      config: EMAILJS_CFG,
      recipient: EMAILJS_RECIPIENT,
      configured: isEmailJsConfigured(),
      planReady: isEmailTemplateReady('makeMyPlan'),
      consultationReady: isEmailTemplateReady('consultation'),
      consultationTemplate: resolveEmailTemplateId('consultation'),
      directTemplate: resolveEmailTemplateId(' template_direct '),
    }));
  `;
  return JSON.parse(execFileSync(process.execPath, ['--input-type=module', '--eval', script], {
    encoding: 'utf8',
    env: { ...env, ...overrides },
    stdio: ['ignore', 'pipe', 'pipe'],
  })) as {
    config: EmailJsConfig;
    recipient: string;
    configured: boolean;
    planReady: boolean;
    consultationReady: boolean;
    consultationTemplate: string;
    directTemplate: string;
  };
}

const now = new Date(2026, 11, 7, 12);
const source = { source: ' newsletter ', medium: 'email', campaign: 'launch' };
const application = { ...SAMPLE, pan: ' abcde1234f ', email: ' client@example.test ', city: ' Pune ', state: 'Maharashtra', pin: '411001' };
const consultation: ConsultationData = {
  name: ' Sample Client ', mobile: ' 9876543210 ', email: ' client@example.test ',
  city: ' Pune ', need: ' Financial planning ', message: '  ', consent: true,
};
const config: EmailJsConfig = {
  serviceId: ' service_mock ', publicKey: ' public_mock ',
  templates: { makeMyPlan: 'template_plan', consultation: '' },
};
const blankConfig: EmailJsConfig = { serviceId: '', publicKey: '', templates: { makeMyPlan: '', consultation: '' } };
const reply = { status: 200, text: 'OK' };
const sent = { status: 'sent', statusCode: 200, text: 'OK' };
const templateParams: EmailTemplateParams = { summary_text: 'Synthetic test email' };

test('blank or partial EmailJS configuration is unconfigured', () => {
  const blank = readConfig();
  assert.deepEqual(blank.config, blankConfig);
  assert.equal(blank.configured, false);
  assert.equal(blank.planReady, false);
  assert.equal(blank.consultationReady, false);

  const partial = readConfig({
    NEXT_PUBLIC_EMAILJS_SERVICE_ID: ' service_plan ',
    NEXT_PUBLIC_EMAILJS_PUBLIC_KEY: '   ',
    NEXT_PUBLIC_EMAILJS_TEMPLATE_ID: 'template_plan',
  });
  assert.equal(partial.configured, false);
  assert.equal(partial.planReady, false);
});

test('trimmed settings enable the templates and consultation falls back to the plan template', () => {
  const settings = {
    NEXT_PUBLIC_EMAILJS_SERVICE_ID: ' service_plan ',
    NEXT_PUBLIC_EMAILJS_PUBLIC_KEY: ' public_key ',
    NEXT_PUBLIC_EMAILJS_TEMPLATE_ID: ' template_plan ',
    NEXT_PUBLIC_EMAILJS_TO_EMAIL: ' team@example.test ',
  };
  const fallback = readConfig(settings);
  assert.deepEqual(fallback.config, {
    serviceId: 'service_plan', publicKey: 'public_key', templates: { makeMyPlan: 'template_plan', consultation: '' },
  });
  assert.equal(fallback.recipient, 'team@example.test');
  assert.equal(fallback.configured, true);
  assert.equal(fallback.planReady, true);
  assert.equal(fallback.consultationReady, true);
  assert.equal(fallback.consultationTemplate, 'template_plan');
  assert.equal(fallback.directTemplate, 'template_direct');

  const dedicated = readConfig({ ...settings, NEXT_PUBLIC_EMAILJS_CONSULTATION_TEMPLATE_ID: ' template_consultation ' });
  assert.equal(dedicated.consultationTemplate, 'template_consultation');
  const missing = readConfig({ ...settings, NEXT_PUBLIC_EMAILJS_TEMPLATE_ID: '' });
  assert.equal(missing.configured, true);
  assert.equal(missing.planReady, false);
  assert.equal(missing.consultationReady, false);
});

test('masks a PAN by default and hides short values completely', () => {
  assert.equal(maskPan('ABCDE1234F'), 'XXXXXX234F');
  assert.equal(maskPan(' abcde1234f '), 'XXXXXX234F');
  assert.equal(maskPan('1234'), 'XXXX');
  assert.equal(maskPan('ab'), 'XX');
  assert.equal(maskPan('   '), '—');
  assert.equal(maskPan(), '—');

  const masked = buildMakeMyPlanEmailParams({ ...application, pan: '1234' }, source, { now });
  assert.ok(masked.plan_reference.endsWith('-0000'));
  assert.equal(masked.summary_text.includes('1234'), false);
  const unmasked = buildMakeMyPlanEmailParams(application, source, { now, maskPan: false });
  assert.equal(unmasked.client_pan, 'ABCDE1234F');
  assert.ok(unmasked.summary_text.includes('ABCDE1234F'));
});

test('maps the sample application into routing fields, financial results, and a plain-text digest', () => {
  const params = buildMakeMyPlanEmailParams(application, source, { now });
  assert.equal(params.to_email, EMAILJS_RECIPIENT || FIRM.email);
  assert.equal(params.reply_to, 'client@example.test');
  assert.equal(params.client_email, params.reply_to);
  assert.equal(params.client_pan, 'XXXXXX234F');
  assert.equal(params.client_location, 'Pune, Maharashtra, 411001');
  assert.equal(params.plan_reference, 'MMP-20261207-234F');
  assert.equal(params.risk_score, '78 / 120');
  assert.equal(params.risk_category, 'Moderately aggressive');
  assert.equal(params.model_portfolios, 'Short: B | Medium: E | Long: H');
  assert.equal(params.post_tax_income, '₹9,60,000');
  assert.equal(params.emergency_fund, '₹2,80,000');
  assert.equal(params.health_cover, '₹10 lakh');
  assert.equal(params.term_life_cover, '₹95 lakh');
  assert.equal(params.personal_accident_cover, '₹50 lakh');
  assert.equal(params.traffic_source, 'newsletter / email / launch');
  assert.ok(params.summary_text.includes(params.client_pan));
  assert.ok(params.summary_text.includes(params.emergency_fund));
  assert.equal(params.summary_text.includes('ABCDE1234F'), false);
});

test('trims consultation fields and supplies a readable fallback for a blank message', () => {
  const params = buildConsultationEmailParams(consultation, source, now);
  assert.equal(params.to_email, EMAILJS_RECIPIENT || FIRM.email);
  assert.equal(params.client_name, 'Sample Client');
  assert.equal(params.client_mobile, '9876543210');
  assert.equal(params.client_city, 'Pune');
  assert.equal(params.reply_to, 'client@example.test');
  assert.equal(params.client_email, params.reply_to);
  assert.equal(params.consultation_need, 'Financial planning');
  assert.equal(params.client_message, '—');
  assert.ok(params.summary_text.includes('Sample Client'));
  assert.ok(params.summary_text.includes('Message — —'));
});

test('skips server rendering, blank configuration and missing templates without calling a transport', async (context) => {
  const transport = context.mock.fn<EmailTransport>(async () => reply);
  assert.deepEqual(await sendEmail('makeMyPlan', templateParams, { config }), { status: 'skipped', reason: 'ssr' });
  assert.deepEqual(await sendEmail('makeMyPlan', templateParams, { config: blankConfig, transport }), { status: 'skipped', reason: 'not_configured' });
  assert.deepEqual(await sendEmail('consultation', templateParams, { config: { ...config, templates: blankConfig.templates }, transport }), { status: 'skipped', reason: 'missing_template' });
  assert.equal(transport.mock.callCount(), 0);
});

test('passes the service, resolved template, payload and key to the transport', async (context) => {
  const transport = context.mock.fn<EmailTransport>(async () => reply);
  const options = { config, transport, now };
  assert.deepEqual(await sendEmail('makeMyPlan', templateParams, options), sent);
  assert.deepEqual(await sendMakeMyPlanEmail(application, source, options), sent);
  assert.deepEqual(await sendConsultationEmail(consultation, source, { ...options, templateId: ' template_override ' }), sent);
  assert.deepEqual(transport.mock.calls.map((call) => call.arguments), [
    ['service_mock', 'template_plan', templateParams, 'public_mock'],
    ['service_mock', 'template_plan', buildMakeMyPlanEmailParams(application, source, { now }), 'public_mock'],
    ['service_mock', 'template_override', buildConsultationEmailParams(consultation, source, now), 'public_mock'],
  ]);
});

test('normalizes SDK errors and resolved non-success statuses', async () => {
  const rejection = { status: 400, text: 'Invalid template' };
  for (const [error, message] of [[rejection, 'Invalid template'], [new Error('Offline'), 'Offline'], ['Service unavailable', 'Service unavailable'], [undefined, 'EmailJS delivery failed.']]) {
    const result = await sendEmail('makeMyPlan', templateParams, { config, transport: async () => { throw error; } });
    assert.deepEqual(result, { status: 'failed', error: message });
  }
  assert.deepEqual(await sendEmail('makeMyPlan', templateParams, { config, transport: async () => rejection }), { status: 'failed', error: 'Invalid template' });
});

test('throwOnError preserves transport errors and reports incomplete setup', async () => {
  const rejection = { status: 400, text: 'Invalid template' };
  const transport: EmailTransport = async () => { throw rejection; };
  await assert.rejects(sendEmail('makeMyPlan', templateParams, { config, transport, throwOnError: true }), (error) => error === rejection);
  await assert.rejects(sendEmail('makeMyPlan', templateParams, { config: blankConfig, transport, throwOnError: true }), /service ID and public key/);
  await assert.rejects(sendEmail('makeMyPlan', templateParams, { config, transport, templateId: '', throwOnError: true }), /template ID is required/);
});
