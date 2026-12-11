import type { SmtpConfig } from '../types/pdfEmail.ts';

const DEFAULT_SMTP_HOST = 'smtp.gmail.com';
const DEFAULT_SMTP_PORT = 465;

function parsePort(raw: string | undefined): number {
  const value = raw?.trim();
  if (!value) return DEFAULT_SMTP_PORT;
  if (!/^\d+$/.test(value)) return 0;
  const port = Number.parseInt(value, 10);
  return port >= 1 && port <= 65535 ? port : 0;
}

function parseSecure(raw: string | undefined, port: number): boolean {
  const value = raw?.trim().toLowerCase();
  if (value === 'true') return true;
  if (value === 'false') return false;
  return port === 465;
}

function normalizePassword(raw: string | undefined, host: string): string {
  const value = raw?.trim() ?? '';
  return host.toLowerCase() === DEFAULT_SMTP_HOST ? value.replace(/\s+/g, '') : value;
}

export function getSmtpConfig(env: Record<string, string | undefined> = process.env): SmtpConfig {
  const host = env.SMTP_HOST?.trim() || DEFAULT_SMTP_HOST;
  const port = parsePort(env.SMTP_PORT);
  const user = env.SMTP_USER?.trim() ?? '';

  return {
    host,
    port,
    secure: parseSecure(env.SMTP_SECURE, port),
    user,
    pass: normalizePassword(env.SMTP_PASS, host),
    fromEmail: env.SMTP_FROM_EMAIL?.trim() || user,
    toEmail: env.SMTP_TO_EMAIL?.trim() || user,
    sendApplicantConfirmation: env.SMTP_SEND_APPLICANT_CONFIRMATION?.trim().toLowerCase() === 'true',
  };
}

export function isSmtpConfigured(config: SmtpConfig = getSmtpConfig()): boolean {
  return Boolean(
    config.host.trim()
      && Number.isInteger(config.port)
      && config.port >= 1
      && config.port <= 65535
      && config.user.trim()
      && config.pass.trim()
      && config.fromEmail.trim()
      && config.toEmail.trim(),
  );
}
