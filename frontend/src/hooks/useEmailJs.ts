'use client';

import { useRef, useState } from 'react';
import { isEmailJsConfigured } from '../config/emailjs.ts';
import { emailErrorMessage, sendConsultationEmail, sendEmail, sendMakeMyPlanEmail } from '../lib/emailjs.ts';
import { captureVisitSource } from '../lib/tracking.ts';
import type { EmailSendResult, EmailTemplateKey, EmailTemplateParams, MakeMyPlanEmailOptions, SendEmailOptions } from '../types/emailjs.ts';
import type { ConsultationData, OnboardingData } from '../types/mmp.ts';

export function useEmailJs() {
  const [sending, setSending] = useState(false);
  const [lastResult, setLastResult] = useState<EmailSendResult | null>(null);
  const inProgress = useRef(false);

  async function send(deliver: () => Promise<EmailSendResult>): Promise<EmailSendResult> {
    if (inProgress.current) return { status: 'skipped', reason: 'in_progress' };
    inProgress.current = true;
    setSending(true);
    setLastResult(null);

    try {
      const result = await deliver();
      setLastResult(result);
      return result;
    } catch (error) {
      setLastResult({ status: 'failed', error: emailErrorMessage(error) });
      throw error;
    } finally {
      inProgress.current = false;
      setSending(false);
    }
  }

  return {
    sending,
    error: lastResult?.status === 'failed' ? lastResult.error : null,
    lastResult,
    isConfigured: isEmailJsConfigured(),
    sendMakeMyPlan(data: OnboardingData, options?: MakeMyPlanEmailOptions) {
      return send(() => sendMakeMyPlanEmail(data, captureVisitSource(), options));
    },
    sendConsultation(data: ConsultationData, options?: SendEmailOptions) {
      return send(() => sendConsultationEmail(data, captureVisitSource(), options));
    },
    sendCustom(template: EmailTemplateKey | string, params: EmailTemplateParams, options?: SendEmailOptions) {
      return send(() => sendEmail(template, params, options));
    },
    reset() {
      setLastResult(null);
    },
  };
}
