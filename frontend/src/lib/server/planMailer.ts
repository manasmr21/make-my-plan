import { getSmtpConfig, isSmtpConfigured } from '../../config/smtp.ts';
import { FIRM, HEALTH, PA, TERM } from '../../data/policy.ts';
import type { NumericInput, OnboardingData, TrafficSource } from '../../types/mmp.ts';
import type { ApplicationPdfResult, PlanEmailApiResponse, SmtpConfig } from '../../types/pdfEmail.ts';
import { calculateAdvice } from '../advice.ts';
import { calcAge, escapeHtml, fmtDate, inr, inrShort } from '../formatters.ts';
import { buildApplicationPdf } from '../pdf/applicationPdf.ts';
import { maskPanValue } from '../pdf/pdfFormatters.ts';

const MISSING = '—';

export interface MailAttachment {
  filename: string;
  content: Buffer;
  contentType: string;
}

export interface MailMessage {
  from: string;
  to: string;
  replyTo?: string;
  subject: string;
  text: string;
  html: string;
  attachments?: MailAttachment[];
}

export interface MailTransport {
  sendMail(message: MailMessage): Promise<{ messageId?: string }>;
  close?(): void;
}

export interface SendPlanEmailOptions {
  config?: SmtpConfig;
  transport?: MailTransport;
  now?: Date;
}

function sanitizeHeader(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function display(value: NumericInput | undefined): string {
  return value?.toString().trim() || MISSING;
}

function money(value: NumericInput | undefined): string {
  const input = value?.toString().trim();
  const amount = Number(input);
  return input && Number.isFinite(amount) ? inr(amount) : MISSING;
}

function trafficLabel(source?: TrafficSource): string {
  return [source?.source, source?.medium, source?.campaign]
    .map((value) => value?.trim())
    .filter(Boolean)
    .join(' / ') || 'direct';
}

function textSection(heading: string, rows: readonly [string, string][]): string {
  return [heading, ...rows.map(([label, value]) => `${label}: ${value}`)].join('\n');
}

function htmlSection(heading: string, rows: readonly [string, string][]): string {
  const body = rows
    .map(
      ([label, value], index) =>
        `<tr style="background:${index % 2 === 1 ? '#F3F7F4' : '#FFFFFF'}">`
        + `<td style="padding:8px 12px;border-bottom:1px solid #E4EAE5;color:#43534C;width:42%;font-size:13px">${escapeHtml(label)}</td>`
        + `<td style="padding:8px 12px;border-bottom:1px solid #E4EAE5;color:#14211B;font-weight:600;text-align:right;font-size:13px">${escapeHtml(value)}</td>`
        + `</tr>`,
    )
    .join('');

  return (
    `<h3 style="margin:20px 0 8px;font-size:14px;color:#10231C;letter-spacing:0.02em;text-transform:uppercase">${escapeHtml(heading)}</h3>`
    + `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;border:1px solid #D3DCD5;border-radius:6px;overflow:hidden">`
    + body
    + `</table>`
  );
}

export function buildCompanyMailMessage(
  data: OnboardingData,
  pdf: ApplicationPdfResult,
  config: SmtpConfig,
  source?: TrafficSource,
  now = new Date(),
): MailMessage {
  const age = data.age?.toString().trim() || calcAge(data.dob, now);
  const plan = calculateAdvice({ ...data, age });
  const category = plan.cat;
  const clientName = display(data.name);
  const pan = data.pan?.trim().toUpperCase() || MISSING;
  const submittedAt = fmtDate(data.ts?.profile ?? now.toISOString(), true);
  const location = [data.city, data.state, data.pin].map((value) => value?.trim()).filter(Boolean).join(', ') || MISSING;
  const replyTo = sanitizeHeader(data.email?.trim() ?? '');

  const personalRows: [string, string][] = [
    ['Full name (as per PAN)', clientName],
    ['PAN', pan],
    ['Date of birth', fmtDate(data.dob?.trim())],
    ['Age', age ? `${age} years` : MISSING],
    ['Gender', display(data.gender)],
    ['Father’s or spouse’s name', display(data.fsn)],
    ['Email', display(data.email)],
    ['Mobile', display(data.mobile)],
    ['Location', location],
    ['Traffic source', trafficLabel(source)],
  ];

  const riskRows: [string, string][] = [
    ['Risk score', plan.score === null ? MISSING : `${plan.score} / 120`],
    ['Risk category', category?.name ?? MISSING],
    ['MMP tier', category?.mmp ?? MISSING],
    ['Model portfolios', category ? `Short: ${category.p[0]} | Medium: ${category.p[1]} | Long: ${category.p[2]}` : MISSING],
    ['Strategy', category?.strategy ?? MISSING],
  ];

  const financeRows: [string, string][] = [
    ['Post-tax annual income', money(data.inc_post)],
    ['Metro city', display(data.metro)],
    ['Planned retirement age', display(data.ret_age)],
    ['Monthly expenses (excl. EMIs)', money(data.mexp)],
    ['Monthly EMIs', money(data.emi)],
    ['Loans outstanding', money(data.loan)],
    ['Dependents’ future goals', money(data.goal)],
    ['Existing life cover', money(data.cover)],
    ['Total assets', money(data.assets)],
    ['Net worth', inr(plan.netWorth)],
    ['Dependents', display(data.dep)],
    ['Industry', display(data.ind4)],
    ['Income source', display(data.src)],
    ['Number of income sources', data.src === 'Business' ? MISSING : display(data.nsrc)],
  ];

  const adviceRows: [string, string][] = [
    ['Emergency fund', `${inr(plan.fund)} (${plan.ef.months} months of ${inr(plan.outflow)}/mo)`],
    ['Health cover', `${inrShort(plan.hcover)} — ${HEALTH[plan.hb].join(', ')}`],
    [
      'Term life cover',
      plan.termCover ? `${inrShort(plan.termCover)} — ${TERM.map(([name]) => name).join(', ')}` : 'Nil',
    ],
    [
      'Personal accident cover',
      plan.pa ? `${inrShort(plan.pa)} — ${PA.map(([name]) => name).join(', ')}` : 'Nil',
    ],
  ];

  const text = [
    `New Make My Plan application received`,
    `Plan reference: ${pdf.planReference}`,
    `Submitted: ${submittedAt}`,
    `Attached PDF: ${pdf.filename} (3 pages, watermarked)`,
    '',
    textSection('1. Personal Details', personalRows),
    '',
    textSection('2. Risk Profile', riskRows),
    '',
    textSection('3. Financial Inputs', financeRows),
    '',
    textSection('4. Calculated Plan Summary', adviceRows),
  ].join('\n');

  const html = `<!DOCTYPE html>
<html lang="en">
<body style="margin:0;padding:24px;background:#F6F7F2;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:#14211B">
  <div style="max-width:660px;margin:0 auto;background:#FFFFFF;border:1px solid #D3DCD5;border-radius:10px;overflow:hidden">
    <div style="background:#10231C;padding:20px 24px;border-bottom:3px solid #C9A24B">
      <div style="font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:#C9A24B;font-weight:700">Make My Plan</div>
      <h1 style="margin:4px 0 0;font-size:20px;color:#EEF2EC;font-weight:600">New Client Application</h1>
      <p style="margin:6px 0 0;font-size:13px;color:#B9C6BE">Reference: <strong style="color:#FFFFFF">${escapeHtml(pdf.planReference)}</strong> &middot; Submitted ${escapeHtml(submittedAt)}</p>
    </div>
    <div style="padding:20px 24px">
      <div style="background:#E7EFEA;border-left:4px solid #1E5B47;border-radius:4px;padding:12px 14px;font-size:13px;color:#14211B">
        <strong>3-page watermarked PDF attached:</strong> ${escapeHtml(pdf.filename)}<br>
        <span style="color:#43534C">Page 1: Personal details &middot; Page 2: Risk score &amp; 15 questions &middot; Page 3: Financial inputs &amp; calculated plan. Reply directly to this email to reach ${escapeHtml(clientName)}.</span>
      </div>
      ${htmlSection('1. Personal Details', personalRows)}
      ${htmlSection('2. Risk Profile', riskRows)}
      ${htmlSection('3. Financial Inputs', financeRows)}
      ${htmlSection('4. Calculated Plan Summary', adviceRows)}
    </div>
  </div>
</body>
</html>`;

  return {
    from: `"Make My Plan" <${sanitizeHeader(config.fromEmail)}>`,
    to: sanitizeHeader(config.toEmail),
    ...(replyTo ? { replyTo } : {}),
    subject: `Make My Plan Application — ${sanitizeHeader(clientName)} (${sanitizeHeader(pdf.planReference)})`,
    text,
    html,
    attachments: [
      {
        filename: pdf.filename,
        content: Buffer.from(pdf.bytes),
        contentType: 'application/pdf',
      },
    ],
  };
}

export function buildApplicantConfirmationMessage(
  data: OnboardingData,
  pdf: ApplicationPdfResult,
  config: SmtpConfig,
  now = new Date(),
): MailMessage {
  const clientName = display(data.name);
  const maskedPan = maskPanValue(data.pan);
  const submittedAt = fmtDate(data.ts?.profile ?? now.toISOString(), true);

  const text = [
    `Hello ${clientName},`,
    '',
    `We have received your Make My Plan application.`,
    `Plan reference: ${pdf.planReference}`,
    `PAN (masked): ${maskedPan}`,
    `Submitted: ${submittedAt}`,
    '',
    `If you have any questions, contact us at ${FIRM.email} or ${FIRM.phone} (Mon–Sat, 10 AM to 6 PM).`,
    '',
    `Regards,`,
    `Make My Plan`,
  ].join('\n');

  const html = `<!DOCTYPE html>
<html lang="en">
<body style="margin:0;padding:24px;background:#F6F7F2;font-family:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:#14211B">
  <div style="max-width:560px;margin:0 auto;background:#FFFFFF;border:1px solid #D3DCD5;border-radius:10px;overflow:hidden">
    <div style="background:#10231C;padding:18px 24px;border-bottom:3px solid #C9A24B">
      <div style="font-size:11px;letter-spacing:0.08em;text-transform:uppercase;color:#C9A24B;font-weight:700">Make My Plan</div>
      <h1 style="margin:4px 0 0;font-size:19px;color:#EEF2EC;font-weight:600">Application Received</h1>
    </div>
    <div style="padding:20px 24px;font-size:14px;line-height:1.55;color:#14211B">
      <p style="margin:0 0 12px">Hello ${escapeHtml(clientName)},</p>
      <p style="margin:0 0 16px">Thank you for completing your Make My Plan application. We have received your details and will review them shortly.</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;border:1px solid #D3DCD5;margin-bottom:16px">
        <tr><td style="padding:8px 12px;border-bottom:1px solid #E4EAE5;color:#43534C;font-size:13px">Plan reference</td><td style="padding:8px 12px;border-bottom:1px solid #E4EAE5;font-weight:600;text-align:right;font-size:13px">${escapeHtml(pdf.planReference)}</td></tr>
        <tr style="background:#F3F7F4"><td style="padding:8px 12px;border-bottom:1px solid #E4EAE5;color:#43534C;font-size:13px">PAN (masked)</td><td style="padding:8px 12px;border-bottom:1px solid #E4EAE5;font-weight:600;text-align:right;font-size:13px">${escapeHtml(maskedPan)}</td></tr>
        <tr><td style="padding:8px 12px;color:#43534C;font-size:13px">Submitted</td><td style="padding:8px 12px;font-weight:600;text-align:right;font-size:13px">${escapeHtml(submittedAt)}</td></tr>
      </table>
      <p style="margin:0;font-size:13px;color:#5A6962">Need help? Email <a href="mailto:${escapeHtml(FIRM.email)}" style="color:#1E5B47">${escapeHtml(FIRM.email)}</a> or call ${escapeHtml(FIRM.phone)} (Mon–Sat, 10 AM to 6 PM).</p>
    </div>
  </div>
</body>
</html>`;

  return {
    from: `"Make My Plan (No Reply)" <${sanitizeHeader(config.fromEmail)}>`,
    to: sanitizeHeader(data.email?.trim() ?? ''),
    subject: `We received your Make My Plan application (${sanitizeHeader(pdf.planReference)})`,
    text,
    html,
  };
}

function safeMailError(error: unknown): string {
  if (error instanceof Error && error.message.trim()) {
    const msg = error.message.trim();
    if (/invalid login|auth|535|username and password not accepted/i.test(msg)) {
      return 'SMTP authentication failed. Check SMTP_USER and your Gmail App Password in SMTP_PASS.';
    }
    if (/econnrefused|etimedout|enotfound|esocket/i.test(msg)) {
      return 'Could not connect to the SMTP server. Please try again.';
    }
    return 'Email delivery failed. Please retry shortly.';
  }
  return 'Email delivery failed. Please retry shortly.';
}

async function createSmtpTransport(config: SmtpConfig): Promise<MailTransport> {
  const { default: nodemailer } = await import('nodemailer');
  return nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: {
      user: config.user,
      pass: config.pass,
    },
    connectionTimeout: 15_000,
    greetingTimeout: 15_000,
    socketTimeout: 20_000,
  });
}

export async function sendApplicationPdfEmails(
  data: OnboardingData,
  source?: TrafficSource,
  options: SendPlanEmailOptions = {},
): Promise<PlanEmailApiResponse> {
  const config = options.config ?? getSmtpConfig();
  if (!isSmtpConfigured(config)) {
    return { status: 'skipped', reason: 'not_configured' };
  }

  const now = options.now ?? new Date();
  let pdf: ApplicationPdfResult;
  try {
    pdf = await buildApplicationPdf(data, source, { maskPan: false, now });
  } catch (error) {
    return { status: 'failed', error: error instanceof Error ? error.message : 'Could not generate application PDF.' };
  }

  const ownedTransport = !options.transport;
  let transport: MailTransport | null = options.transport ?? null;

  try {
    transport ??= await createSmtpTransport(config);
    const companyMessage = buildCompanyMailMessage(data, pdf, config, source, now);
    await transport.sendMail(companyMessage);

    let applicantConfirmation: 'sent' | 'skipped' | 'failed' = 'skipped';
    if (config.sendApplicantConfirmation && data.email?.trim()) {
      try {
        await transport.sendMail(buildApplicantConfirmationMessage(data, pdf, config, now));
        applicantConfirmation = 'sent';
      } catch {
        applicantConfirmation = 'failed';
      }
    }

    return {
      status: 'sent',
      planReference: pdf.planReference,
      filename: pdf.filename,
      applicantConfirmation,
    };
  } catch (error) {
    return { status: 'failed', error: safeMailError(error) };
  } finally {
    if (ownedTransport) transport?.close?.();
  }
}
