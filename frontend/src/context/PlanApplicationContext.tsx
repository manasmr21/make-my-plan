'use client';

import { createContext, useContext, useState, useSyncExternalStore, type ReactNode } from 'react';
import { captureVisitSource, STORAGE_KEYS, submitPlanApplication } from '@/lib/tracking';
import { validateOnboardingStep, validateRiskQuestions } from '@/lib/validation';
import type { OnboardingData } from '@/types/mmp';
import type { PlanEmailApiResponse } from '@/types/pdfEmail';

export type ApplicationStep = 0 | 1;
type ConfirmationStatus = 'sent' | 'failed';

interface ApplicationState {
  d: OnboardingData;
  n: ApplicationStep;
  ready: boolean;
  sending: boolean;
  submission: 'saved' | 'submitted' | null;
  emailStatus: 'pending' | 'sent' | 'failed' | null;
  confirmationStatus: ConfirmationStatus | null;
}

const INITIAL_STATE: ApplicationState = {
  d: {}, n: 0, ready: false, sending: false, submission: null, emailStatus: null, confirmationStatus: null,
};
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
    const confirmationStatus = submission && (saved.confirmationStatus === 'sent' || saved.confirmationStatus === 'failed')
      ? saved.confirmationStatus
      : null;
    return { ...EMPTY_STATE, d, n, submission, emailStatus, confirmationStatus };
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
      const { d, n, submission, emailStatus, confirmationStatus } = next;
      localStorage.setItem(STORAGE_KEYS.onboarding, JSON.stringify({ d, n, submission, emailStatus, confirmationStatus }));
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

  async function withSubmissionLock<T>(action: () => Promise<T>): Promise<T> {
    return navigator.locks ? await navigator.locks.request(`${STORAGE_KEYS.onboarding}:submit`, action) : action();
  }

  async function deliverApplicationEmail(): Promise<ConfirmationStatus> {
    const { d } = state;
    const submittedAt = d.ts?.profile ?? new Date().toISOString();
    try {
      const response = await fetch('/api/send-plan-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: d, source: captureVisitSource(), submittedAt }),
      });
      const result = (await response.json().catch(() => null)) as PlanEmailApiResponse | null;
      if (response.ok && result?.status === 'sent') {
        const confirmationStatus = result.applicantConfirmation === 'sent' ? 'sent' : 'failed';
        save({ ...state, submission: 'submitted', sending: false, emailStatus: 'sent', confirmationStatus });
        return confirmationStatus;
      }
    } catch {
      // The accepted application and its local copy are available for retrying email delivery.
    }
    save({ ...state, sending: false, emailStatus: 'failed', confirmationStatus: 'failed' });
    return 'failed';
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
    async submit(): Promise<ConfirmationStatus | undefined> {
      if (!editable() || state.n !== 1 || !state.d.scored || validateRiskQuestions(state.d).length
        || validateOnboardingStep(0, state.d).length || validateOnboardingStep(1, state.d).length) return;

      const d = { ...state.d, ts: { ...state.d.ts, profile: new Date().toISOString() } };
      publish({ ...state, sending: true });
      try {
        return await withSubmissionLock(async () => {
          const saved = loadApplication();
          if (saved.submission) {
            publish(saved);
            return;
          }
          const submission = await submitPlanApplication(d);
          save({ ...state, d, submission, sending: true, emailStatus: 'pending' });
          return deliverApplicationEmail();
        });
      } catch (error) {
        publish({ ...state, sending: false });
        throw error;
      }
    },
    async retryEmail(): Promise<ConfirmationStatus | undefined> {
      if (state.sending || !state.submission
        || (state.emailStatus !== 'pending' && state.emailStatus !== 'failed')) return;

      publish({ ...state, sending: true });
      try {
        return await withSubmissionLock(async () => {
          const saved = loadApplication();
          if (saved.submission && (saved.d.ts?.profile !== state.d.ts?.profile || saved.emailStatus === 'sent')) {
            publish(saved);
            return;
          }
          save({ ...state, emailStatus: 'pending' });
          return deliverApplicationEmail();
        });
      } catch {
        save({ ...state, sending: false, emailStatus: 'failed', confirmationStatus: 'failed' });
        return 'failed';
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
