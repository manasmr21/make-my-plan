import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { test } from 'node:test';
import { PDFDocument } from 'pdf-lib';

import { getSmtpConfig, isSmtpConfigured } from '../../config/smtp.ts';
import { SAMPLE } from '../../data/policy.ts';
import type { OnboardingData } from '../../types/mmp.ts';
import type { SmtpConfig } from '../../types/pdfEmail.ts';
import {
  buildApplicantConfirmationMessage,
  buildCompanyMailMessage,
  sendApplicationPdfEmails,
  type MailMessage,
  type MailTransport,
} from '../server/planMailer.ts';
import { buildApplicationPdf } from '../pdf/applicationPdf.ts';

const SMTP_ENV_KEYS = [
  'SMTP_HOST',
  'SMTP_PORT',
  'SMTP_SECURE',
  'SMTP_USER',
  'SMTP_PASS',
  'SMTP_FROM_EMAIL',
  'SMTP_TO_EMAIL',
  'SMTP_SEND_APPLICANT_CONFIRMATION',
] as const;

function readSmtpConfig(overrides: Partial<Record<(typeof SMTP_ENV_KEYS)[number], string>> = {}) {
  const env = { ...process.env };
  for (const key of SMTP_ENV_KEYS) delete env[key];

  const moduleUrl = new URL('../../config/smtp.ts', import.meta.url).href;
  const script = `
    import { getSmtpConfig, isSmtpConfigured } from ${JSON.stringify(moduleUrl)};
    const config = getSmtpConfig();
    process.stdout.write(JSON.stringify({ config, configured: isSmtpConfigured(config) }));
  `;

  return JSON.parse(execFileSync(process.execPath, ['--input-type=module', '--eval', script], {
    encoding: 'utf8',
    env: { ...env, ...overrides },
    stdio: ['ignore', 'pipe', 'pipe'],
  })) as { config: SmtpConfig; configured: boolean };
}

const now = new Date('2026-12-09T05:15:00.000Z');
const source = { source: 'newsletter', medium: 'email', campaign: 'launch' };

const application: OnboardingData = {
  ...SAMPLE,
  name: 'Ananya Deshmukh',
  pan: ' abcde1234f ',
  dob: '1999-04-15',
  gender: 'Female',
  fsn: 'Rajesh Deshmukh',
  state: 'Odisha',
  city: 'Bhubaneswar',
  metro: 'No',
  pin: '751001',
  mobile: '9876543210',
  email: 'ananya@example.test',
  consent: true,
  elig: true,
  scored: true,
  ts: {
    details: '2026-12-09T05:10:00.000Z',
    profile: '2026-12-09T05:15:00.000Z',
  },
};

const singleGmailConfig = getSmtpConfig({
  SMTP_USER: 'owner@gmail.com',
  SMTP_PASS: 'abcd efgh ijkl mnop',
});

test('blank or partial SMTP env is unconfigured and defaults to Gmail TLS settings', () => {
  const blank = readSmtpConfig();
  assert.equal(blank.configured, false);
  assert.equal(blank.config.host, 'smtp.gmail.com');
  assert.equal(blank.config.port, 465);
  assert.equal(blank.config.secure, true);
  assert.equal(blank.config.sendApplicantConfirmation, false);

  const partial = readSmtpConfig({ SMTP_USER: 'owner@gmail.com', SMTP_PASS: '   ' });
  assert.equal(partial.configured, false);

  const badPort = readSmtpConfig({ SMTP_USER: 'owner@gmail.com', SMTP_PASS: 'secret', SMTP_PORT: 'not-a-number' });
  assert.equal(badPort.configured, false);
});

test('single-Gmail configuration sends to self by default and strips pasted App Password spaces', () => {
  const gmail = readSmtpConfig({
    SMTP_USER: ' owner@gmail.com ',
    SMTP_PASS: ' abcd efgh ijkl mnop ',
  });

  assert.equal(gmail.configured, true);
  assert.equal(gmail.config.host, 'smtp.gmail.com');
  assert.equal(gmail.config.port, 465);
  assert.equal(gmail.config.secure, true);
  assert.equal(gmail.config.fromEmail, 'owner@gmail.com');
  assert.equal(gmail.config.toEmail, 'owner@gmail.com');
  assert.equal(gmail.config.pass, 'abcdefghijklmnop');
  assert.equal(gmail.config.sendApplicantConfirmation, false);
});

test('supports explicit SMTP overrides while preserving spaces on non-Gmail hosts', () => {
  const custom = readSmtpConfig({
    SMTP_HOST: 'smtp.custom.test',
    SMTP_PORT: '587',
    SMTP_USER: 'sender@custom.test',
    SMTP_PASS: ' pass with space ',
    SMTP_FROM_EMAIL: 'noreply@custom.test',
    SMTP_TO_EMAIL: 'inbox@custom.test',
    SMTP_SEND_APPLICANT_CONFIRMATION: 'true',
  });

  assert.equal(custom.configured, true);
  assert.equal(custom.config.secure, false);
  assert.equal(custom.config.pass, 'pass with space');
  assert.equal(custom.config.fromEmail, 'noreply@custom.test');
  assert.equal(custom.config.toEmail, 'inbox@custom.test');
  assert.equal(custom.config.sendApplicantConfirmation, true);
});

test('skips delivery cleanly when SMTP is unconfigured without calling transport', async () => {
  let called = 0;
  const transport: MailTransport = {
    async sendMail() {
      called++;
      return { messageId: 'unexpected' };
    },
  };

  const result = await sendApplicationPdfEmails(application, source, {
    config: getSmtpConfig({}),
    transport,
    now,
  });

  assert.deepEqual(result, { status: 'skipped', reason: 'not_configured' });
  assert.equal(called, 0);
  assert.equal(isSmtpConfigured(getSmtpConfig({})), false);
});

test('sends single self-addressed email with customer details, replyTo, and 3-page PDF attachment', async () => {
  const delivered: MailMessage[] = [];
  const transport: MailTransport = {
    async sendMail(message) {
      delivered.push(message);
      return { messageId: `mock-${delivered.length}` };
    },
  };

  const result = await sendApplicationPdfEmails(application, source, {
    config: singleGmailConfig,
    transport,
    now,
  });

  assert.deepEqual(result, {
    status: 'sent',
    planReference: 'MMP-20261209-234F',
    filename: 'Ananya_Deshmukh_ABCDE1234F_MMP_application.pdf',
    applicantConfirmation: 'skipped',
  });
  assert.equal(delivered.length, 1);

  const [mail] = delivered;
  assert.equal(mail.from, '"Make My Plan" <owner@gmail.com>');
  assert.equal(mail.to, 'owner@gmail.com');
  assert.equal(mail.replyTo, 'ananya@example.test');
  assert.ok(mail.subject.includes('Ananya Deshmukh'));
  assert.ok(mail.subject.includes('MMP-20261209-234F'));
  assert.ok(mail.text.includes('ABCDE1234F'));
  assert.ok(mail.text.includes('78 / 120'));
  assert.ok(mail.html.includes('ABCDE1234F'));
  assert.ok(mail.html.includes('3-page watermarked PDF attached'));

  assert.equal(mail.attachments?.length, 1);
  const [attachment] = mail.attachments ?? [];
  assert.equal(attachment.filename, 'Ananya_Deshmukh_ABCDE1234F_MMP_application.pdf');
  assert.equal(attachment.contentType, 'application/pdf');
  assert.equal(attachment.content.subarray(0, 5).toString('ascii'), '%PDF-');

  const pdf = await PDFDocument.load(attachment.content);
  assert.equal(pdf.getPageCount(), 3);
});

test('sends optional applicant confirmation with masked PAN and isolates confirmation errors', async () => {
  const configWithConfirm: SmtpConfig = { ...singleGmailConfig, sendApplicantConfirmation: true };
  const delivered: MailMessage[] = [];
  const okTransport: MailTransport = {
    async sendMail(message) {
      delivered.push(message);
      return { messageId: `msg-${delivered.length}` };
    },
  };

  const bothOk = await sendApplicationPdfEmails(application, source, {
    config: configWithConfirm,
    transport: okTransport,
    now,
  });
  assert.equal(bothOk.status, 'sent');
  if (bothOk.status === 'sent') assert.equal(bothOk.applicantConfirmation, 'sent');
  assert.equal(delivered.length, 2);

  const confirmation = delivered[1];
  assert.equal(confirmation.to, 'ananya@example.test');
  assert.equal(confirmation.attachments, undefined);
  assert.ok(confirmation.text.includes('XXXXXX234F'));
  assert.equal(confirmation.text.includes('ABCDE1234F'), false);

  // Company mail succeeds while secondary confirmation throws
  let attempts = 0;
  const partialFailTransport: MailTransport = {
    async sendMail() {
      attempts++;
      if (attempts === 2) throw new Error('Mailbox full');
      return { messageId: 'company-ok' };
    },
  };
  const partialResult = await sendApplicationPdfEmails(application, source, {
    config: configWithConfirm,
    transport: partialFailTransport,
    now,
  });
  assert.equal(partialResult.status, 'sent');
  if (partialResult.status === 'sent') assert.equal(partialResult.applicantConfirmation, 'failed');
});

test('sanitizes email headers, escapes HTML, and hides credentials on SMTP errors', async () => {
  const xssApp: OnboardingData = {
    ...application,
    name: 'Alice <script>alert(1)</script>\r\nBcc: evil@attacker.test',
    email: 'alice@example.test\r\nCc: evil@attacker.test',
  };
  const pdf = await buildApplicationPdf(xssApp, source, { now });
  const msg = buildCompanyMailMessage(xssApp, pdf, singleGmailConfig, source, now);
  const confirm = buildApplicantConfirmationMessage(xssApp, pdf, singleGmailConfig, now);

  assert.equal(/[\r\n]/.test(msg.subject), false);
  assert.equal(/[\r\n]/.test(msg.replyTo ?? ''), false);
  assert.equal(msg.html.includes('<script>'), false);
  assert.ok(msg.html.includes('&lt;script&gt;'));
  assert.equal(confirm.html.includes('<script>'), false);

  const authFailure = await sendApplicationPdfEmails(application, source, {
    config: singleGmailConfig,
    now,
    transport: {
      async sendMail() {
        throw new Error('535-5.7.8 Username and Password not accepted (abcdefghijklmnop)');
      },
    },
  });
  assert.equal(authFailure.status, 'failed');
  if (authFailure.status === 'failed') {
    assert.ok(authFailure.error.includes('App Password'));
    assert.equal(authFailure.error.includes('abcdefghijklmnop'), false);
  }
});
