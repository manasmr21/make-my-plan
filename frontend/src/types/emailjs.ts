export type EmailTemplateKey = 'makeMyPlan' | 'consultation';

export interface EmailJsConfig {
  serviceId: string;
  publicKey: string;
  templates: Record<EmailTemplateKey, string>;
}

export type EmailTemplateParams = Record<string, string>;

export type EmailSendResult =
  | { status: 'sent'; statusCode: number; text: string }
  | { status: 'skipped'; reason: 'not_configured' | 'missing_template' | 'ssr' | 'in_progress' }
  | { status: 'failed'; error: string };

export type EmailTransport = (
  serviceId: string,
  templateId: string,
  params: EmailTemplateParams,
  publicKey: string,
) => Promise<{ status: number; text: string }>;

export interface SendEmailOptions {
  templateId?: string;
  config?: EmailJsConfig;
  transport?: EmailTransport;
  throwOnError?: boolean;
}

export interface MakeMyPlanEmailOptions extends SendEmailOptions {
  maskPan?: boolean;
  now?: Date;
}

interface FormEmailParams extends EmailTemplateParams {
  to_email: string;
  reply_to: string;
  subject: string;
  submitted_at: string;
  client_name: string;
  client_email: string;
  client_mobile: string;
  client_city: string;
  traffic_source: string;
  summary_text: string;
}

export interface MakeMyPlanEmailParams extends FormEmailParams {
  plan_reference: string;
  client_pan: string;
  client_dob: string;
  client_age: string;
  client_gender: string;
  client_father_or_spouse: string;
  client_location: string;
  client_state: string;
  client_pincode: string;
  risk_score: string;
  risk_category: string;
  mmp_category: string;
  model_portfolios: string;
  risk_strategy: string;
  post_tax_income: string;
  metro_city: string;
  retirement_age: string;
  monthly_expenses: string;
  monthly_emis: string;
  loans_outstanding: string;
  dependents_goal: string;
  existing_life_cover: string;
  total_assets: string;
  net_worth: string;
  has_dependents: string;
  industry: string;
  income_source: string;
  income_sources_count: string;
  emergency_fund: string;
  emergency_fund_months: string;
  health_cover: string;
  health_plans: string;
  term_life_cover: string;
  term_life_plans: string;
  personal_accident_cover: string;
  personal_accident_plans: string;
}

export interface ConsultationEmailParams extends FormEmailParams {
  consultation_need: string;
  client_message: string;
}
