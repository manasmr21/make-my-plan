'use client';

import { usePathname } from 'next/navigation';
import { createContext, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';
import { CFG, LIVE } from '@/config/site';
import { feeBreakup } from '@/lib/advice';
import { clamp } from '@/lib/formatters';
import { buildOnboardingRecord, buildRegisterB, captureVisitSource, postJSON, saveRegisterA, saveRegisterB, sendRecord, STORAGE_KEYS, trackEvent } from '@/lib/tracking';
import { validateOnboardingStep, validateRiskQuestions } from '@/lib/validation';
import type { OnboardingData, OnboardingStep, OnboardingTimestamps, ProviderResultSource } from '@/types/mmp';

interface OnboardingState {
  d: OnboardingData;
  n: OnboardingStep;
  ready: boolean;
}

const INITIAL_STATE: OnboardingState = { d: {}, n: 0, ready: false };
const EMPTY_STATE: OnboardingState = { ...INITIAL_STATE, ready: true };

export function maxAllowed(data: OnboardingData): OnboardingStep {
  if (!data.ts?.details) return 0;
  if (!data.ts.profile) return 1;
  if (data.kyc !== 'complied' || (LIVE.kyc && data.providerResults?.kyc !== 'live')) return 2;
  if (!data.agree || !data.ts.agree) return 3;
  if (!data.paid || (LIVE.pay && data.providerResults?.payment !== 'live')) return 4;
  return 6;
}

function firstAllowed(data: OnboardingData, lastStep: OnboardingStep): OnboardingStep {
  return lastStep >= 4 && LIVE.pay && (data.paymentRequestId || data.paid) ? 3 : 0;
}

function allowedStep(data: OnboardingData, step: number): OnboardingStep {
  const lastStep = maxAllowed(data);
  const firstStep = firstAllowed(data, lastStep);
  return clamp(Number.isFinite(step) ? Math.trunc(step) : firstStep, firstStep, lastStep) as OnboardingStep;
}

function clearPayment(data: OnboardingData): OnboardingData {
  return {
    ...data,
    paid: false, paying: '', payFail: false, paymentRequestId: undefined, pay: undefined, finalised: false,
    ts: { ...data.ts, pay: undefined, report: undefined, survey: undefined },
    providerResults: { ...data.providerResults, payment: undefined },
  };
}

function clearAgreement(data: OnboardingData): OnboardingData {
  const reset = clearPayment(data);
  return {
    ...reset,
    agree: false,
    ts: { ...reset.ts, agview: undefined, agree: undefined },
  };
}

function clearKyc(data: OnboardingData): OnboardingData {
  const reset = clearAgreement(data);
  return {
    ...reset,
    kc: false, kyc: '', kycAt: undefined, kycErr: false,
    ts: { ...reset.ts, kyc: undefined },
    providerResults: { ...reset.providerResults, kyc: undefined },
  };
}

function restoreProgress(data: OnboardingData): OnboardingData {
  const hasKycResult = data.kyc === 'complied' || data.kyc === 'not';
  if (LIVE.kyc && (data.kyc === 'demo' || (hasKycResult && data.providerResults?.kyc !== 'live'))) {
    return clearKyc(data);
  }
  if (LIVE.pay && (data.paying === 'demo' || (data.paid && data.providerResults?.payment !== 'live'))) return clearPayment(data);
  return data;
}

function loadState(): OnboardingState {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.onboarding) ?? '{}');
    if (!saved?.d || typeof saved.d !== 'object' || Array.isArray(saved.d)) return EMPTY_STATE;
    const d = restoreProgress(saved.d);
    if (d.scored && validateRiskQuestions(d).length) d.scored = false;
    return { d, n: allowedStep(d, Number(saved.n)), ready: true };
  } catch {
    return EMPTY_STATE;
  }
}

type PaymentInfo = { mode?: string; ref?: string };

function withPayment(data: OnboardingData, info: PaymentInfo, now = new Date()): OnboardingData {
  const { fee, tax, gw, total } = feeBreakup();
  const time = now.getTime();
  return {
    ...data,
    paid: true,
    payFail: false,
    paying: '',
    paymentRequestId: undefined,
    ts: { ...data.ts, pay: now.toISOString() },
    pay: {
      status: 'Payment Received',
      date: now.toLocaleDateString('en-IN'),
      time: now.toLocaleTimeString('en-IN'),
      mode: info.mode || 'Online',
      ref: info.ref || 'DEMO-' + time.toString(36).toUpperCase(),
      fee, tax, gatewayCharges: gw, total,
      receiptNo: 'MMP-R-' + String(time).slice(-8),
    },
  };
}

function withTimestamp(data: OnboardingData, key: keyof OnboardingTimestamps, now = new Date()): OnboardingData {
  return { ...data, ts: { ...data.ts, [key]: now.toISOString() } };
}

type Operation = 'payment' | 'kyc';
type Verification = { status: 'paid' | 'failed' | 'pending'; ref: string; mode: string };

const waitForDemo = (milliseconds: number) => new Promise<void>((resolve) => setTimeout(resolve, milliseconds));

function sendMilestone(data: OnboardingData, event: 'agreement' | 'payment') {
  sendRecord({ ...buildRegisterB(data, captureVisitSource()), event });
}

function createOnboardingStore() {
  let state = INITIAL_STATE;
  let initialized = false;
  const listeners = new Set<() => void>();
  const operations = new Map<Operation, symbol>();

  const notify = () => listeners.forEach((listener) => listener());
  const initialize = () => {
    if (initialized) return;
    state = loadState();
    initialized = true;
  };

  const syncStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEYS.onboarding && event.key !== null) return;
    state = loadState();
    notify();
  };

  const commit = (update: (current: OnboardingState) => OnboardingState) => {
    initialize();
    const next = update(state);
    if (next === state) return;
    state = { d: next.d, n: allowedStep(next.d, next.n), ready: true };
    try {
      localStorage.setItem(STORAGE_KEYS.onboarding, JSON.stringify({ d: state.d, n: state.n }));
    } catch {
      // The wizard can continue in memory when storage is blocked.
    }
    notify();
  };

  async function runOperation(kind: Operation, task: (isCurrent: () => boolean) => Promise<void>) {
    if (operations.has(kind)) return;
    const token = Symbol();
    operations.set(kind, token);
    const isCurrent = () => operations.get(kind) === token;
    try {
      await task(isCurrent);
    } finally {
      if (isCurrent()) operations.delete(kind);
    }
  }

  function setData(patch: Partial<OnboardingData>) {
    commit((current) => ({ ...current, d: { ...current.d, ...patch } }));
  }

  function finishKyc(complied: boolean, source: ProviderResultSource) {
    if (maxAllowed(state.d) !== 2 || !state.d.kc) {
      if (state.d.kyc === 'checking' || state.d.kyc === 'demo') setData({ kyc: '' });
      return;
    }
    const now = new Date();
    commit((current) => {
      const d: OnboardingData = {
        ...current.d,
        kyc: complied ? 'complied' : 'not',
        kycAt: now.toISOString(),
        providerResults: { ...current.d.providerResults, kyc: source },
      };
      return { ...current, d: complied ? withTimestamp(d, 'kyc', now) : d };
    });
  }

  function finishPayment(source: ProviderResultSource, info: PaymentInfo = {}) {
    const before = state;
    commit((current) => {
      if (maxAllowed(current.d) !== 4) return current;
      const d = withPayment(current.d, info);
      return { ...current, d: { ...d, providerResults: { ...d.providerResults, payment: source } } };
    });
    if (state !== before) sendMilestone(state.d, 'payment');
  }

  function paymentFailed() {
    setData({ paying: '', payFail: true, paymentRequestId: undefined });
  }

  function setPaymentPending(requestId?: string) {
    setData({ paying: 'wait', payFail: false, paymentRequestId: requestId });
  }

  function startPayment() {
    initialize();
    const endpoint = CFG.paymentEndpoint;
    if (maxAllowed(state.d) !== 4 || state.d.paying || state.d.paymentRequestId) return;

    void runOperation('payment', async (isCurrent) => {
      try {
        const requestId = endpoint ? window.crypto.randomUUID() : undefined;
        setPaymentPending(requestId);
        if (!endpoint) {
          await waitForDemo(1000);
          if (!isCurrent()) return;
          if (state.d.paying === 'wait') setData({ paying: 'demo' });
          return;
        }

        const record = buildRegisterB(state.d, captureVisitSource());
        const breakup = feeBreakup();
        const body = { requestId, amount: breakup.total, breakup, record };
        const response = await postJSON<{ redirectUrl: string }>(endpoint, body);
        if (!isCurrent() || state.d.paymentRequestId !== requestId) return;
        if (typeof response.redirectUrl !== 'string') throw new Error('Missing provider redirect');
        const redirect = new URL(response.redirectUrl);
        if (redirect.protocol !== 'https:') throw new Error('Invalid provider redirect');
        window.location.assign(redirect.href);
      } catch {
        if (!isCurrent()) return;
        if (!endpoint || !state.d.paymentRequestId) {
          paymentFailed();
          return;
        }
        // The provider may have accepted the request before the connection failed.
        setData({ paying: '' });
      }
    });
  }

  function verifyPayment() {
    initialize();
    const endpoint = CFG.paymentEndpoint;
    const requestId = state.d.paymentRequestId;
    if (!endpoint || !requestId || maxAllowed(state.d) !== 4) return;

    void runOperation('payment', async (isCurrent) => {
      const matchesRequest = () => isCurrent() && state.d.paymentRequestId === requestId;
      setPaymentPending(requestId);
      try {
        const result = await postJSON<Verification>(endpoint, { action: 'verify', requestId });
        if (!matchesRequest()) return;
        if (result.status === 'paid' && typeof result.ref === 'string' && result.ref.trim()) {
          finishPayment('live', { ref: result.ref, mode: typeof result.mode === 'string' ? result.mode : undefined });
        } else if (result.status === 'failed') paymentFailed();
      } catch {
        // Keep the request available for another status check.
      } finally {
        if (matchesRequest()) setData({ paying: '' });
      }
    });
  }

  const actions = {
    updateData(patch: Partial<OnboardingData>) {
      commit((current) => {
        const { d } = current;
        if (firstAllowed(d, maxAllowed(d)) > 0) return current;
        const next = { ...d, ...patch };
        const changedIdentity = d.name !== next.name || d.pan !== next.pan || d.dob !== next.dob;
        if (LIVE.kyc && d.kyc && changedIdentity) return { ...current, d: clearKyc(next) };
        if (d.ts?.agree && (current.n < 3 || !next.agree)) return { ...current, d: clearAgreement(next) };
        return { ...current, d: next };
      });
    },
    goToStep(step: number) {
      commit((current) => ({ ...current, n: allowedStep(current.d, step) }));
    },
    advance(step: OnboardingStep) {
      const before = state;
      let lead: OnboardingData | undefined;
      commit((current) => {
        let { d } = current;
        if (current.n !== step || validateOnboardingStep(step, d).length) return current;
        if (step === 0) {
          if (!d.ts?.details) lead = d;
          d = withTimestamp(d, 'details');
        }
        if (step === 1) {
          if (!d.scored || validateRiskQuestions(d).length) return current;
          d = withTimestamp({ ...d, finalised: false }, 'profile');
        }
        if (step === 3 && !d.ts?.agree) d = withTimestamp(d, 'agree');
        if (step === 5 && !d.ts?.survey) d = withTimestamp(d, 'survey');
        return { ...current, d, n: allowedStep(d, step + 1) };
      });
      if (step === 3 && !before.d.ts?.agree && state.d.ts?.agree) sendMilestone(state.d, 'agreement');
      if (lead) saveRegisterA(buildOnboardingRecord(lead, captureVisitSource()));
    },
    enterStep(step: OnboardingStep) {
      let completed: OnboardingData | undefined;
      commit((current) => {
        let { d } = current;
        if (current.n !== step) return current;
        if (step === 3 && !d.ts?.agview) d = withTimestamp(d, 'agview');
        if (step === 5 || step === 6) {
          if (!d.ts?.report) d = withTimestamp(d, 'report');
          if (!d.finalised) {
            d = { ...d, finalised: true };
            completed = d;
          }
        }
        return d === current.d ? current : { ...current, d };
      });
      if (completed) {
        const source = captureVisitSource();
        saveRegisterB(buildRegisterB(completed, source));
        trackEvent('report_ready', source);
      }
    },
    scoreProfile() {
      commit((current) => current.n === 1 && !validateRiskQuestions(current.d).length
        ? { ...current, d: withTimestamp({ ...current.d, scored: true }, 'score') }
        : current);
    },
    checkKyc() {
      initialize();
      if (maxAllowed(state.d) !== 2 || !state.d.kc) return;
      void runOperation('kyc', async (isCurrent) => {
        const { pan, name, dob } = state.d;
        setData({ kyc: 'checking', kycErr: false });
        if (!LIVE.kyc) {
          await waitForDemo(1100);
          if (isCurrent() && state.d.kyc === 'checking') setData({ kyc: 'demo' });
          return;
        }
        const matchesClient = () => isCurrent() && state.d.kyc === 'checking'
          && state.d.pan === pan && state.d.name === name && state.d.dob === dob;
        try {
          const { status } = await postJSON<{ status: string }>(CFG.kycEndpoint, { pan: (pan ?? '').toUpperCase(), name, dob });
          if (!matchesClient()) return;
          if (status !== 'complied' && status !== 'not_complied') throw new Error('Unexpected KYC status');
          finishKyc(status === 'complied', 'live');
        } catch {
          if (matchesClient()) setData({ kyc: '', kycErr: true });
        } finally {
          if (isCurrent() && state.d.kyc === 'checking') setData({ kyc: '' });
        }
      });
    },
    chooseDemoKyc(complied: boolean) {
      if (!LIVE.kyc && state.d.kyc === 'demo') finishKyc(complied, 'demo');
    },
    startPayment,
    verifyPayment,
    chooseDemoPayment(paid: boolean) {
      if (LIVE.pay || state.d.paying !== 'demo') return;
      if (paid) finishPayment('demo', { mode: 'UPI (demo)' });
      else paymentFailed();
    },
    reset() {
      initialize();
      operations.clear();
      state = EMPTY_STATE;
      try {
        localStorage.removeItem(STORAGE_KEYS.onboarding);
        localStorage.removeItem(STORAGE_KEYS.registerB);
      } catch {
        // In-memory state has already been reset.
      }
      notify();
    },
  };

  return {
    actions,
    getSnapshot: () => state,
    subscribe(listener: () => void) {
      initialize();
      if (listeners.size === 0) window.addEventListener('storage', syncStorage);
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0) window.removeEventListener('storage', syncStorage);
      };
    },
    handleReturn(url: URL) {
      initialize();
      const { searchParams } = url;
      const payment = searchParams.get('payment');
      const payReturn = payment === 'success' || payment === 'failed';
      const info = { mode: searchParams.get('mode') ?? '', ref: searchParams.get('ref') ?? '' };
      if (payReturn) {
        searchParams.delete('payment');
        searchParams.delete('mode');
        searchParams.delete('ref');
        window.history.replaceState(window.history.state, '', url.pathname + url.search + url.hash);
      }

      if (payReturn && LIVE.pay) verifyPayment();
      else if (payReturn && state.d.paying && maxAllowed(state.d) === 4) {
        if (payment === 'success') finishPayment('demo', info);
        else paymentFailed();
      }

      // A reload interrupts any local timer or request that never reached a provider return.
      if (state.d.kyc === 'checking' && !operations.has('kyc')) setData({ kyc: LIVE.kyc ? '' : 'demo' });
      if (state.d.paying === 'wait' && !operations.has('payment')) setData({ paying: LIVE.pay ? '' : 'demo' });
    },
  };
}

type OnboardingContextValue = OnboardingState & ReturnType<typeof createOnboardingStore>['actions'] & { canGoBack: boolean };

const OnboardingContext = createContext<OnboardingContextValue | null>(null);

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [store] = useState(createOnboardingStore);
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot, () => INITIAL_STATE);

  useEffect(() => {
    if (pathname === '/apply') store.handleReturn(new URL(window.location.href));
  }, [pathname, store]);

  return (
    <OnboardingContext.Provider value={{ ...state, ...store.actions, canGoBack: state.n > firstAllowed(state.d, maxAllowed(state.d)) }}>
      {children}
    </OnboardingContext.Provider>
  );
}

export function useOnboarding(): OnboardingContextValue {
  const value = useContext(OnboardingContext);
  if (!value) throw new Error('useOnboarding requires OnboardingProvider.');
  return value;
}
