import { calcAge } from '@/lib/formatters';
import { getCloudflarePlanEmailOptions } from '@/lib/server/cloudflarePlanEmail';
import { sendApplicationPdfEmails } from '@/lib/server/planMailer';
import { validateOnboardingStep, validateRiskQuestions } from '@/lib/validation';
import type { OnboardingData, TrafficSource } from '@/types/mmp';
import type { PlanEmailApiResponse, PlanEmailRequestBody } from '@/types/pdfEmail';

export const runtime = 'nodejs';

const MAX_BODY_BYTES = 32_768;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX = 5;
const MAX_TRACKED_IPS = 2_000;

const ipHits = new Map<string, number[]>();

function clientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  const realIp = request.headers.get('x-real-ip')?.trim();
  return forwarded || realIp || 'local';
}

function checkRateLimit(ip: string, nowMs: number): { allowed: boolean; retryAfterSeconds: number } {
  const cutoff = nowMs - RATE_LIMIT_WINDOW_MS;

  if (ipHits.size > MAX_TRACKED_IPS) {
    for (const [key, timestamps] of ipHits) {
      const fresh = timestamps.filter((ts) => ts > cutoff);
      if (fresh.length) ipHits.set(key, fresh);
      else ipHits.delete(key);
    }
  }

  const recent = (ipHits.get(ip) ?? []).filter((ts) => ts > cutoff);
  if (recent.length >= RATE_LIMIT_MAX) {
    const oldest = recent[0] ?? nowMs;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + RATE_LIMIT_WINDOW_MS - nowMs) / 1000));
    ipHits.set(ip, recent);
    return { allowed: false, retryAfterSeconds };
  }

  recent.push(nowMs);
  ipHits.set(ip, recent);
  return { allowed: true, retryAfterSeconds: 0 };
}

function isOriginAllowed(request: Request): boolean {
  if (process.env.NODE_ENV !== 'production') return true;
  const origin = request.headers.get('origin');
  if (!origin) return true;
  const host = (request.headers.get('x-forwarded-host') ?? request.headers.get('host') ?? '').split(',')[0]?.trim();
  if (!host) return true;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

function parseSource(raw: unknown): TrafficSource | undefined {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return undefined;
  const candidate = raw as Record<string, unknown>;
  const clean = (value: unknown) => (typeof value === 'string' ? value.trim().slice(0, 120) : '');
  return {
    source: clean(candidate.source),
    medium: clean(candidate.medium),
    campaign: clean(candidate.campaign),
  };
}

function parseSubmittedDate(raw: unknown): Date {
  if (typeof raw === 'string' && raw.trim()) {
    const parsed = new Date(raw);
    if (!Number.isNaN(parsed.getTime())) return parsed;
  }
  return new Date();
}

function jsonResponse(body: PlanEmailApiResponse, status: number, headers?: HeadersInit): Response {
  return Response.json(body, { status, headers });
}

export async function POST(request: Request): Promise<Response> {
  if (!isOriginAllowed(request)) {
    return jsonResponse({ status: 'failed', error: 'Cross-origin requests are not allowed.' }, 403);
  }

  const contentLength = Number(request.headers.get('content-length') ?? '0');
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return jsonResponse({ status: 'failed', error: 'Request payload is too large.' }, 413);
  }

  const nowMs = Date.now();
  const limit = checkRateLimit(clientIp(request), nowMs);
  if (!limit.allowed) {
    return jsonResponse(
      { status: 'failed', error: 'Too many submission attempts. Please wait a few minutes and retry.' },
      429,
      { 'Retry-After': String(limit.retryAfterSeconds) },
    );
  }

  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch {
    return jsonResponse({ status: 'failed', error: 'Unable to read request body.' }, 400);
  }

  if (Buffer.byteLength(rawBody, 'utf8') > MAX_BODY_BYTES) {
    return jsonResponse({ status: 'failed', error: 'Request payload is too large.' }, 413);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawBody);
  } catch {
    return jsonResponse({ status: 'failed', error: 'Request body must be valid JSON.' }, 400);
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return jsonResponse({ status: 'failed', error: 'Application data is required.' }, 400);
  }

  const { data: rawData, source: rawSource, submittedAt } = parsed as Partial<PlanEmailRequestBody>;
  if (!rawData || typeof rawData !== 'object' || Array.isArray(rawData)) {
    return jsonResponse({ status: 'failed', error: 'Application data is required.' }, 400);
  }

  const now = parseSubmittedDate(submittedAt);
  const age = rawData.age?.toString().trim() || calcAge(rawData.dob, now);
  const normalizedData: OnboardingData = { ...rawData, age };

  const validationErrors = [
    ...validateOnboardingStep(0, normalizedData, now),
    ...validateRiskQuestions(normalizedData),
    ...validateOnboardingStep(1, normalizedData, now),
  ];

  if (validationErrors.length) {
    return jsonResponse({ status: 'failed', error: validationErrors[0][1] }, 400);
  }

  try {
    const result = await sendApplicationPdfEmails(normalizedData, parseSource(rawSource), {
      ...getCloudflarePlanEmailOptions(),
      now,
    });
    if (result.status === 'failed') {
      return jsonResponse(result, 502);
    }
    return jsonResponse(result, 200);
  } catch {
    return jsonResponse({ status: 'failed', error: 'Unable to send application email right now.' }, 500);
  }
}
