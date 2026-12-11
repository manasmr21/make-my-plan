import type { OnboardingData, TrafficSource } from './mmp.ts';

export interface ApplicationPdfOptions {
  maskPan?: boolean;
  now?: Date;
  watermarkText?: string;
}

export interface ApplicationPdfResult {
  bytes: Uint8Array;
  filename: string;
  planReference: string;
  pageCount: 3;
}

export interface SmtpConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  fromEmail: string;
  toEmail: string;
  sendApplicantConfirmation: boolean;
}

export interface PlanEmailRequestBody {
  data: OnboardingData;
  source?: TrafficSource;
  submittedAt?: string;
}

export type PlanEmailApiResponse =
  | {
      status: 'sent';
      planReference: string;
      filename: string;
      applicantConfirmation: 'sent' | 'skipped' | 'failed';
    }
  | { status: 'skipped'; reason: 'not_configured' }
  | { status: 'failed'; error: string };
