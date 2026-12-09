import { CFG } from '../config/site.ts';
import { HEALTH, RISK_QUESTION_FIELDS } from '../data/policy.ts';
import type { AdviceResult, ConsultationData, OnboardingData, TrafficSource } from '../types/mmp.ts';
import { calculateAdvice, feeBreakup, parseRiskAnswer } from './advice.ts';
import { documentBase, planReference } from './formatters.ts';

const onboardingAdapters = [CFG.kycEndpoint, CFG.esignEndpoint, CFG.paymentEndpoint];
const onboardingScope = onboardingAdapters.some(Boolean) ? ':' + JSON.stringify(onboardingAdapters) : '';

export const STORAGE_KEYS = {
  display: 'mmp-display',
  onboarding: 'mmp-onboarding-v1' + onboardingScope,
  source: 'mmp-src',
  clicks: 'mmp-clicks',
  registerA: 'mmp-register-a',
  registerB: 'mmp-onboarding-v1-register-b' + onboardingScope,
} as const;

type StorageAccess = Pick<Storage, 'getItem' | 'setItem'>;

export function captureSource(search: string, referrer: string, storage?: StorageAccess): TrafficSource {
  const params = new URLSearchParams(search);
  const source: TrafficSource = {
    source: params.get('utm_source') || params.get('ref') || '',
    medium: params.get('utm_medium') || '',
    campaign: params.get('utm_campaign') || '',
  };

  try {
    if (source.source) {
      storage?.setItem(STORAGE_KEYS.source, JSON.stringify(source));
    } else {
      const saved = JSON.parse(storage?.getItem(STORAGE_KEYS.source) ?? '{}') as Partial<TrafficSource> | null;
      if (typeof saved?.source === 'string') source.source = saved.source;
      if (typeof saved?.medium === 'string') source.medium = saved.medium;
      if (typeof saved?.campaign === 'string') source.campaign = saved.campaign;
    }
  } catch {
    // Storage may be unavailable or contain data from a previous session.
  }

  if (!source.source) {
    try {
      source.source = referrer ? new URL(referrer).hostname : 'direct';
    } catch {
      source.source = 'direct';
    }
  }
  return source;
}

export function captureVisitSource(): TrafficSource {
  if (typeof window === 'undefined') return captureSource('', '');
  const { search: query, pathname, hash } = window.location;
  const params = new URLSearchParams(query);
  const payment = params.get('payment');
  if ((pathname === '/apply' || hash === '#apply') && (payment === 'success' || payment === 'failed')) params.delete('ref');
  const search = params.toString();
  const { referrer } = window.document;
  try {
    return captureSource(search, referrer, window.sessionStorage);
  } catch {
    return captureSource(search, referrer);
  }
}

export function buildConsultationRecord(data: ConsultationData, source: TrafficSource, now = new Date()) {
  return {
    type: 'register',
    register: 'A',
    kind: 'consultation',
    at: now.toISOString(),
    name: data.name.trim(),
    mobile: data.mobile.trim(),
    email: data.email.trim(),
    city: data.city.trim(),
    need: data.need.trim(),
    message: data.message.trim(),
    source,
  } as const;
}

export function buildOnboardingRecord(data: OnboardingData, source: TrafficSource, now = new Date()) {
  return {
    type: 'register',
    register: 'A',
    kind: 'onboarding',
    at: now.toISOString(),
    name: data.name,
    mobile: data.mobile,
    city: data.city,
    email: data.email,
    source,
  } as const;
}

function applicationDetails(data: OnboardingData, advice: AdviceResult) {
  const { cat } = advice;
  const answers = RISK_QUESTION_FIELDS.map((field, index) => parseRiskAnswer(data[field], index));
  return {
    client: {
      name: data.name,
      pan: (data.pan ?? '').toUpperCase(),
      dob: data.dob,
      age: data.age,
      gender: data.gender,
      fatherOrSpouse: data.fsn,
      state: data.state,
      city: data.city,
      pincode: data.pin,
      mobile: data.mobile,
      email: data.email,
    },
    riskProfile: {
      answers: answers.map((value) => value === null ? null : 'abcde'[value - 1]),
      points: answers.map((value) => value === null ? null : value * 2),
      score: advice.score,
      category: cat?.name ?? null,
      mmpCategory: cat?.mmp ?? null,
      portfolios: cat ? { shortTerm: cat.p[0], mediumTerm: cat.p[1], longTerm: cat.p[2] } : null,
    },
    queries: {
      postTaxIncome: data.inc_post,
      metro: data.metro,
      retirementAge: data.ret_age,
      monthlyExpenses: data.mexp,
      loans: data.loan,
      dependentsGoal: data.goal,
      existingCover: data.cover,
      assets: data.assets,
      dependents: data.dep,
      industry: data.ind4,
      incomeSource: data.src,
      monthlyEmis: data.emi,
      incomeSources: data.nsrc,
    },
  };
}

export function buildPlanApplicationRecord(data: OnboardingData, source: TrafficSource, now = new Date()) {
  return {
    ...buildOnboardingRecord(data, source, now),
    ...applicationDetails(data, calculateAdvice(data)),
    consent: data.consent === true,
    eligible: data.elig === true,
  };
}

export function buildRegisterB(data: OnboardingData, source: TrafficSource, now = new Date()) {
  const advice = calculateAdvice(data);
  const timestamps = data.ts ?? {};
  const fee = feeBreakup();
  const folder = documentBase(data);

  return {
    type: 'register',
    register: 'B',
    updated: now.toISOString(),
    folder,
    files: {
      agreement: folder + '_Agreement.pdf',
      receipt: folder + '_receipt.pdf',
      report: folder + '_report.pdf',
    },
    source,
    ...applicationDetails(data, advice),
    kyc: { complied: data.kyc === 'complied' ? 'Yes' : 'No', checkedAt: data.kycAt || null, live: data.providerResults?.kyc === 'live' },
    agreement: { viewedAt: timestamps.agview || null, esignedAt: timestamps.agree || null, live: data.providerResults?.esign === 'live' },
    payment: data.paid ? { ...data.pay, live: data.providerResults?.payment === 'live' } : {
      status: null, fee: fee.fee, tax: fee.tax, gatewayCharges: fee.gw, total: fee.total,
    },
    report: { preparedAt: timestamps.report || null, reference: planReference(data, now) },
    advice: {
      emergencyFundMonths: advice.ef.months,
      emergencyFund: advice.fund,
      healthCover: advice.hcover,
      healthPlans: HEALTH[advice.hb],
      humanLifeValue: Math.round(advice.hlv),
      termCoverNeed: Math.round(advice.need),
      termCoverRecommended: advice.termCover,
      personalAccidentCover: advice.pa,
    },
    timestamps,
  } as const;
}

export async function postJSON<Response>(url: string, body: unknown): Promise<Partial<Response>> {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error('HTTP ' + response.status);
  return response.json().catch(() => ({}));
}

export function sendRecord(record: object): void {
  if (CFG.endpoint) void postJSON(CFG.endpoint, record).catch(() => {});
}

function recordClick(storage: StorageAccess, key: string): void {
  const saved: unknown = JSON.parse(storage.getItem(STORAGE_KEYS.clicks) ?? '{}');
  const counters = saved && typeof saved === 'object' && !Array.isArray(saved)
    ? saved as Record<string, unknown>
    : {};
  const count = counters[key];
  counters[key] = typeof count === 'number' && Number.isFinite(count) ? count + 1 : 1;
  storage.setItem(STORAGE_KEYS.clicks, JSON.stringify(counters));
}

export function trackEvent(event: string, source: TrafficSource, extra?: Record<string, unknown>): void {
  if (typeof window === 'undefined') return;
  try {
    recordClick(window.localStorage, source.source + '|' + event);
  } catch {
    // Sending the event is independent of the local counter.
  }
  sendRecord({ ...extra, type: 'event', event, at: new Date().toISOString(), source });
}

type RegisterARecord = ReturnType<typeof buildConsultationRecord> | ReturnType<typeof buildOnboardingRecord>;

function storeRegisterA(record: RegisterARecord): boolean {
  try {
    const storage = window.localStorage;
    const saved: unknown = JSON.parse(storage.getItem(STORAGE_KEYS.registerA) ?? '[]');
    const records = Array.isArray(saved) ? saved : [];
    storage.setItem(STORAGE_KEYS.registerA, JSON.stringify([...records, record]));
    return true;
  } catch {
    return false;
  }
}

export function saveRegisterA(record: RegisterARecord): void {
  if (typeof window === 'undefined') return;
  storeRegisterA(record);
  sendRecord(record);
}

export async function submitPlanApplication(data: OnboardingData): Promise<'saved' | 'submitted'> {
  const record = buildPlanApplicationRecord(data, captureVisitSource());
  if (CFG.endpoint) {
    await postJSON(CFG.endpoint, record);
    storeRegisterA(record);
    return 'submitted';
  }
  if (!storeRegisterA(record)) throw new Error('Application storage is unavailable');
  return 'saved';
}

export function saveRegisterB(record: ReturnType<typeof buildRegisterB>): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.registerB, JSON.stringify(record));
  } catch {
    // Sending the record is independent of the local copy.
  }
  sendRecord(record);
}
