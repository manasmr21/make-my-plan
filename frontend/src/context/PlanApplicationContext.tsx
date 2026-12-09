'use client';

import { createContext, useContext, useState, useSyncExternalStore, type ReactNode } from 'react';
import { isEmailTemplateReady } from '@/config/emailjs';
import { sendMakeMyPlanEmail } from '@/lib/emailjs';
import { captureVisitSource, STORAGE_KEYS, submitPlanApplication } from '@/lib/tracking';
import { validateOnboardingStep, validateRiskQuestions } from '@/lib/validation';
import type { OnboardingData } from '@/types/mmp';

export type ApplicationStep = 0 | 1;

interface ApplicationState {
  d: OnboardingData;
  n: ApplicationStep;
  ready: boolean;
  sending: boolean;
  submission: 'saved' | 'submitted' | null;
  emailStatus: 'pending' | 'sent' | 'failed' | null;
}

const INITIAL_STATE: ApplicationState = { d: {}, n: 0, ready: false, sending: false, submission: null, emailStatus: null };
const EMPTY_STATE: ApplicationState = { ...INITIAL_STATE, ready: true };

function loadApplication(): ApplicationState {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.onboarding) ?? '{}');
    if (!saved?.d || typeof saved.d !== 'object' || Array.isArray(saved.d)) return EMPTY_STATE;
    const d: OnboardingData = saved.d;
    if (d.scored && validateRiskQuestions(d).length) d.scored = false;

    const step = Number(saved.n);
    const submission = saved.submission === 'submitted' || saved.submission === 'saved'
      ? saved.submission
      : d.finalised && step >= 5 ? 'saved' : null;
    const n = submission || (step > 0 && !validateOnboardingStep(0, d).length) ? 1 : 0;
    const emailStatus = submission && (saved.emailStatus === 'pending' || saved.emailStatus === 'sent' || saved.emailStatus === 'failed')
      ? saved.emailStatus
      : null;
    return { ...EMPTY_STATE, d, n, submission, emailStatus };
  } catch {
    return EMPTY_STATE;
  }
}

function createApplicationStore() {
  let state = INITIAL_STATE;
  const listeners = new Set<() => void>();

  function publish(next: ApplicationState) {
    if (next === state) return;
    state = next;
    listeners.forEach((listener) => listener());
  }

  function save(next: ApplicationState) {
    try {
      const { d, n, submission, emailStatus } = next;
      localStorage.setItem(STORAGE_KEYS.onboarding, JSON.stringify({ d, n, submission, emailStatus }));
    } catch {
      // The active form can still run in memory.
    }
    publish(next);
  }

  function syncStorage(event: StorageEvent) {
    if (!state.sending && (event.key === STORAGE_KEYS.onboarding || event.key === null)) publish(loadApplication());
  }

  function editable() {
    return state.ready && !state.sending && !state.submission;
  }

  async function withSubmissionLock(action: () => Promise<void>): Promise<void> {
    if (navigator.locks) await navigator.locks.request(`${STORAGE_KEYS.onboarding}:submit`, action);
    else await action();
  }

  async function deliverApplicationEmail() {
    const { d } = state;
    const now = d.ts?.profile ? new Date(d.ts.profile) : new Date();
    try {
      const result = await sendMakeMyPlanEmail(d, captureVisitSource(), { now });
      if (result.status === 'sent') {
        save({ ...state, submission: 'submitted', sending: false, emailStatus: 'sent' });
        return;
      }
    } catch {
      // The accepted application and its local copy are available for retrying email delivery.
    }
    save({ ...state, sending: false, emailStatus: 'failed' });
  }

  return {
    getSnapshot: () => state,
    subscribe(listener: () => void) {
      if (!state.ready) state = loadApplication();
      if (!listeners.size) window.addEventListener('storage', syncStorage);
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
        if (!listeners.size) window.removeEventListener('storage', syncStorage);
      };
    },
    updateData(patch: Partial<OnboardingData>) {
      if (editable()) save({ ...state, d: { ...state.d, ...patch } });
    },
    advance() {
      if (!editable() || state.n !== 0 || validateOnboardingStep(0, state.d).length) return;
      const d = { ...state.d, ts: { ...state.d.ts, details: new Date().toISOString() } };
      save({ ...state, d, n: 1 });
    },
    goBack() {
      if (editable()) save({ ...state, n: 0 });
    },
    scoreProfile() {
      if (!editable() || state.n !== 1 || validateRiskQuestions(state.d).length) return;
      const d = { ...state.d, scored: true, ts: { ...state.d.ts, score: new Date().toISOString() } };
      save({ ...state, d });
    },
    async submit() {
      if (!editable() || state.n !== 1 || !state.d.scored || validateRiskQuestions(state.d).length
        || validateOnboardingStep(0, state.d).length || validateOnboardingStep(1, state.d).length) return;

      const d = { ...state.d, ts: { ...state.d.ts, profile: new Date().toISOString() } };
      publish({ ...state, sending: true });
      try {
        await withSubmissionLock(async () => {
          const saved = loadApplication();
          if (saved.submission) {
            publish(saved);
            return;
          }
          const submission = await submitPlanApplication(d);
          const sendEmail = isEmailTemplateReady('makeMyPlan');
          save({ ...state, d, submission, sending: sendEmail, emailStatus: sendEmail ? 'pending' : null });
          if (sendEmail) await deliverApplicationEmail();
        });
      } catch (error) {
        publish({ ...state, sending: false });
        throw error;
      }
    },
    async retryEmail() {
      if (state.sending || !state.submission || !isEmailTemplateReady('makeMyPlan')
        || (state.emailStatus !== 'pending' && state.emailStatus !== 'failed')) return;

      publish({ ...state, sending: true });
      try {
        await withSubmissionLock(async () => {
          const saved = loadApplication();
          if (saved.submission && (saved.d.ts?.profile !== state.d.ts?.profile || saved.emailStatus === 'sent')) {
            publish(saved);
            return;
          }
          save({ ...state, emailStatus: 'pending' });
          await deliverApplicationEmail();
        });
      } catch {
        save({ ...state, sending: false, emailStatus: 'failed' });
      }
    },
    startOver() {
      if (state.submission && !state.sending) save(EMPTY_STATE);
    },
  };
}

type ApplicationContextValue = ApplicationState & ReturnType<typeof createApplicationStore>;
const PlanApplicationContext = createContext<ApplicationContextValue | null>(null);

export function PlanApplicationProvider({ children }: { children: ReactNode }) {
  const [store] = useState(createApplicationStore);
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot, () => INITIAL_STATE);
  return <PlanApplicationContext.Provider value={{ ...state, ...store }}>{children}</PlanApplicationContext.Provider>;
}

export function usePlanApplication(): ApplicationContextValue {
  const value = useContext(PlanApplicationContext);
  if (!value) throw new Error('usePlanApplication requires PlanApplicationProvider.');
  return value;
}
