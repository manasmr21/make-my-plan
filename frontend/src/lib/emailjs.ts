import { EMAILJS_CFG, EMAILJS_RECIPIENT, isEmailJsConfigured, resolveEmailTemplateId } from '../config/emailjs.ts';
import { FIRM, HEALTH, PA, TERM } from '../data/policy.ts';
import type {
  ConsultationEmailParams,
  EmailSendResult,
  EmailTemplateKey,
  EmailTemplateParams,
  EmailTransport,
  MakeMyPlanEmailOptions,
  MakeMyPlanEmailParams,
  SendEmailOptions,
} from '../types/emailjs.ts';
import type { ConsultationData, NumericInput, OnboardingData, TrafficSource } from '../types/mmp.ts';
import { calculateAdvice } from './advice.ts';
import { calcAge, fmtDate, inr, inrShort, planReference } from './formatters.ts';

const MISSING = '—';

function display(value: NumericInput | undefined): string {
  return value?.toString().trim() || MISSING;
}

function money(value: NumericInput | undefined): string {
  const input = value?.toString().trim();
  const amount = Number(input);
  return input && Number.isFinite(amount) ? inr(amount) : MISSING;
}

function trafficLabel(source?: TrafficSource): string {
  return [source?.source, source?.medium, source?.campaign].map((value) => value?.trim()).filter(Boolean).join(' / ') || MISSING;
}

function summarySection(heading: string, fields: Record<string, string>): string {
  return [heading, ...Object.entries(fields).map(([label, value]) => `${label} — ${value}`)].join('\n');
}

export function maskPan(pan?: string): string {
  const normalized = pan?.trim().toUpperCase();
  if (!normalized) return MISSING;
  if (normalized.length <= 4) return 'X'.repeat(normalized.length);
  return 'X'.repeat(normalized.length - 4) + normalized.slice(-4);
}

export function buildMakeMyPlanEmailParams(
  data: OnboardingData,
  source?: TrafficSource,
  { maskPan: shouldMaskPan = true, now = new Date() }: Pick<MakeMyPlanEmailOptions, 'maskPan' | 'now'> = {},
): MakeMyPlanEmailParams {
  const age = data.age?.toString().trim() || calcAge(data.dob, now);
  const plan = calculateAdvice({ ...data, age });
  const pan = data.pan?.trim().toUpperCase();
  const meta = {
    to_email: EMAILJS_RECIPIENT || FIRM.email,
    reply_to: data.email?.trim() ?? '',
    subject: 'New Make My Plan application',
    submitted_at: fmtDate(now.toISOString(), true),
    plan_reference: planReference({ ts: data.ts, pan: pan && pan.length > 4 ? pan : undefined }, now),
    traffic_source: trafficLabel(source),
  };
  const client = {
    client_name: display(data.name),
    client_email: display(data.email),
    client_mobile: display(data.mobile),
    client_pan: shouldMaskPan ? maskPan(pan) : display(pan),
    client_dob: fmtDate(data.dob?.trim()),
    client_age: display(age),
    client_gender: display(data.gender),
    client_father_or_spouse: display(data.fsn),
    client_location: [data.city, data.state, data.pin].map((value) => value?.trim()).filter(Boolean).join(', ') || MISSING,
    client_city: display(data.city),
    client_state: display(data.state),
    client_pincode: display(data.pin),
  };
  const category = plan.cat;
  const risk = {
    risk_score: plan.score === null ? MISSING : `${plan.score} / 120`,
    risk_category: category?.name ?? MISSING,
    mmp_category: category?.mmp ?? MISSING,
    model_portfolios: category ? `Short: ${category.p[0]} | Medium: ${category.p[1]} | Long: ${category.p[2]}` : MISSING,
    risk_strategy: category?.strategy ?? MISSING,
  };
  const finances = {
    post_tax_income: money(data.inc_post),
    metro_city: display(data.metro),
    retirement_age: display(data.ret_age),
    monthly_expenses: money(data.mexp),
    monthly_emis: money(data.emi),
    loans_outstanding: money(data.loan),
    dependents_goal: money(data.goal),
    existing_life_cover: money(data.cover),
    total_assets: money(data.assets),
    net_worth: inr(plan.netWorth),
    has_dependents: display(data.dep),
    industry: display(data.ind4),
    income_source: display(data.src),
    income_sources_count: data.src === 'Business' ? MISSING : display(data.nsrc),
  };
  const advice = {
    emergency_fund: inr(plan.fund),
    emergency_fund_months: String(plan.ef.months),
    health_cover: inrShort(plan.hcover),
    health_plans: HEALTH[plan.hb].join(', '),
    term_life_cover: inrShort(plan.termCover),
    term_life_plans: plan.termCover ? TERM.map(([name]) => name).join(', ') : MISSING,
    personal_accident_cover: inrShort(plan.pa),
    personal_accident_plans: plan.pa ? PA.map(([name]) => name).join(', ') : MISSING,
  };

  return {
    ...meta,
    ...client,
    ...risk,
    ...finances,
    ...advice,
    summary_text: [
      summarySection('Make My Plan application', {
        'Plan reference': meta.plan_reference,
        Submitted: meta.submitted_at,
        Source: meta.traffic_source,
      }),
      summarySection('Client details', {
        Name: client.client_name,
        Email: client.client_email,
        Mobile: client.client_mobile,
        PAN: client.client_pan,
        'Date of birth': client.client_dob,
        Age: client.client_age,
        Gender: client.client_gender,
        'Father or spouse': client.client_father_or_spouse,
        Location: client.client_location,
      }),
      summarySection('Risk profile', {
        Score: risk.risk_score,
        Category: risk.risk_category,
        'MMP category': risk.mmp_category,
        Portfolios: risk.model_portfolios,
        Strategy: risk.risk_strategy,
      }),
      summarySection('Financial inputs', {
        'Post-tax income': finances.post_tax_income,
        'Metro city': finances.metro_city,
        'Retirement age': finances.retirement_age,
        'Monthly expenses': finances.monthly_expenses,
        'Monthly EMIs': finances.monthly_emis,
        'Loans outstanding': finances.loans_outstanding,
        'Dependents’ goal': finances.dependents_goal,
        'Existing life cover': finances.existing_life_cover,
        'Total assets': finances.total_assets,
        'Net worth': finances.net_worth,
        Dependents: finances.has_dependents,
        Industry: finances.industry,
        'Income source': finances.income_source,
        'Number of income sources': finances.income_sources_count,
      }),
      summarySection('Calculated advice', {
        'Emergency fund': `${advice.emergency_fund} (${advice.emergency_fund_months} months)`,
        'Health cover': advice.health_cover,
        'Health plans': advice.health_plans,
        'Term life cover': advice.term_life_cover,
        'Term life plans': advice.term_life_plans,
        'Personal accident cover': advice.personal_accident_cover,
        'Personal accident plans': advice.personal_accident_plans,
      }),
    ].join('\n\n'),
  };
}

export function buildConsultationEmailParams(
  data: ConsultationData,
  source?: TrafficSource,
  now = new Date(),
): ConsultationEmailParams {
  const params = {
    to_email: EMAILJS_RECIPIENT || FIRM.email,
    reply_to: data.email.trim(),
    subject: 'New consultation request',
    submitted_at: fmtDate(now.toISOString(), true),
    client_name: display(data.name),
    client_email: display(data.email),
    client_mobile: display(data.mobile),
    client_city: display(data.city),
    consultation_need: display(data.need),
    client_message: display(data.message),
    traffic_source: trafficLabel(source),
  };

  return {
    ...params,
    summary_text: summarySection('Consultation request', {
      Submitted: params.submitted_at,
      Name: params.client_name,
      Email: params.client_email,
      Mobile: params.client_mobile,
      City: params.client_city,
      'Requested help': params.consultation_need,
      Message: params.client_message,
      Source: params.traffic_source,
    }),
  };
}

const sendWithBrowserSdk: EmailTransport = async (serviceId, templateId, params, publicKey) => {
  const { default: emailjs } = await import('@emailjs/browser');
  return emailjs.send(serviceId, templateId, params, { publicKey });
};

export function emailErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message.trim()) return error.message.trim();
  if (typeof error === 'object' && error !== null && 'text' in error && typeof error.text === 'string' && error.text.trim()) {
    return error.text.trim();
  }
  if (typeof error === 'string' && error.trim()) return error.trim();
  return 'EmailJS delivery failed.';
}

export async function sendEmail(
  template: EmailTemplateKey | string,
  params: EmailTemplateParams,
  { config = EMAILJS_CFG, templateId, transport, throwOnError = false }: SendEmailOptions = {},
): Promise<EmailSendResult> {
  if (!transport && typeof window === 'undefined') return { status: 'skipped', reason: 'ssr' };
  if (!isEmailJsConfigured(config)) {
    if (throwOnError) throw new Error('EmailJS service ID and public key are required.');
    return { status: 'skipped', reason: 'not_configured' };
  }

  const id = templateId?.trim() ?? resolveEmailTemplateId(template, config);
  if (!id) {
    if (throwOnError) throw new Error('An EmailJS template ID is required.');
    return { status: 'skipped', reason: 'missing_template' };
  }

  try {
    const response = await (transport ?? sendWithBrowserSdk)(config.serviceId.trim(), id, params, config.publicKey.trim());
    if (response.status >= 200 && response.status < 300) {
      return { status: 'sent', statusCode: response.status, text: response.text };
    }
    throw response;
  } catch (error) {
    if (throwOnError) throw error;
    return { status: 'failed', error: emailErrorMessage(error) };
  }
}

export function sendMakeMyPlanEmail(data: OnboardingData, source?: TrafficSource, options?: MakeMyPlanEmailOptions): Promise<EmailSendResult> {
  return sendEmail('makeMyPlan', buildMakeMyPlanEmailParams(data, source, options), options);
}

export function sendConsultationEmail(
  data: ConsultationData,
  source?: TrafficSource,
  options?: SendEmailOptions & { now?: Date },
): Promise<EmailSendResult> {
  return sendEmail('consultation', buildConsultationEmailParams(data, source, options?.now), options);
}
