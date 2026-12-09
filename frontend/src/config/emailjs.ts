import type { EmailJsConfig, EmailTemplateKey } from '../types/emailjs.ts';

export const EMAILJS_RECIPIENT = process.env.NEXT_PUBLIC_EMAILJS_TO_EMAIL?.trim() ?? '';

export const EMAILJS_CFG: EmailJsConfig = {
  serviceId: process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID?.trim() ?? '',
  publicKey: process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY?.trim() ?? '',
  templates: {
    makeMyPlan: process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID?.trim() ?? '',
    consultation: process.env.NEXT_PUBLIC_EMAILJS_CONSULTATION_TEMPLATE_ID?.trim() ?? '',
  },
};

export function isEmailJsConfigured(config = EMAILJS_CFG): boolean {
  return Boolean(config.serviceId.trim() && config.publicKey.trim());
}

export function resolveEmailTemplateId(template: EmailTemplateKey | string, config = EMAILJS_CFG): string {
  const key = template.trim();
  if (key === 'makeMyPlan') return config.templates.makeMyPlan.trim();
  if (key === 'consultation') return config.templates.consultation.trim() || config.templates.makeMyPlan.trim();
  return key;
}

export function isEmailTemplateReady(template: EmailTemplateKey, config = EMAILJS_CFG): boolean {
  return isEmailJsConfigured(config) && Boolean(resolveEmailTemplateId(template, config));
}
