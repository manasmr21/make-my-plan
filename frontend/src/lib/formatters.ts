import type { OnboardingData } from '../types/mmp.ts';

const HTML_ENTITIES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escapeHtml(value: unknown): string {
  return String(value ?? '').replace(/[&<>"']/g, (character) => HTML_ENTITIES[character]);
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function trimDecimals(value: number, places: number): string {
  return Number(value.toFixed(places)).toLocaleString('en-IN', { maximumFractionDigits: places });
}

export function inr(value: number): string {
  return `${value < 0 ? '−' : ''}₹${Math.round(Math.abs(value)).toLocaleString('en-IN')}`;
}

export function inr2(value: number): string {
  return '₹' + value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function pct(value: number): string {
  return trimDecimals(value * 100, 2);
}

export function inrShort(value: number): string {
  const amount = Math.abs(value);
  const sign = value < 0 ? '−' : '';
  if (amount >= 1e7) return `${sign}₹${trimDecimals(amount / 1e7, 2)} crore`;
  if (amount >= 1e5) return `${sign}₹${trimDecimals(amount / 1e5, 2)} lakh`;
  return inr(value);
}

export function fmtDate(iso?: string, withTime = false): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';

  return withTime
    ? date.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })
    : date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function fmtApplicationTimestamp(iso?: string): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';

  const timestamp = date.toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Kolkata',
  });
  return `${timestamp} IST`;
}

export function calcAge(dob?: string, today = new Date()): string {
  if (!dob) return '';
  const birth = new Date(dob + 'T00:00:00');
  if (Number.isNaN(birth.getTime())) return '';

  let age = today.getFullYear() - birth.getFullYear();
  const month = today.getMonth() - birth.getMonth();
  if (month < 0 || (month === 0 && today.getDate() < birth.getDate())) age--;
  return age >= 0 && age < 120 ? String(age) : '';
}

export function maxDob(today = new Date()): string {
  const date = new Date(today);
  date.setFullYear(date.getFullYear() - 18);
  return date.toISOString().slice(0, 10);
}

export function nameParts(name?: string): { first: string; last: string } {
  const parts = (name ?? '').trim().split(/\s+/).filter(Boolean);
  return { first: parts[0] ?? 'Client', last: parts.length > 1 ? parts[parts.length - 1] : '' };
}

export function documentBase(data: Pick<OnboardingData, 'name' | 'pan'>): string {
  const { first, last } = nameParts(data.name);
  return [first, last, (data.pan ?? '').toUpperCase(), 'MMP']
    .map((part) => part.replace(/[^A-Za-z0-9]+/g, ''))
    .filter(Boolean)
    .join('_');
}

export function planReference(data: Pick<OnboardingData, 'ts' | 'pan'>, now = new Date()): string {
  const date = data.ts?.report ? new Date(data.ts.report) : now;
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const pan = (data.pan ?? '').toUpperCase().slice(-4) || '0000';
  return `MMP-${date.getFullYear()}${month}${day}-${pan}`;
}
