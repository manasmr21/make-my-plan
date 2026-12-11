import type { PDFFont } from 'pdf-lib';
import type { NumericInput, OnboardingData } from '../../types/mmp.ts';
import { documentBase, inr, inrShort } from '../formatters.ts';

const MISSING = '-';

export function pdfSafeText(value: unknown): string {
  return String(value ?? '')
    .replace(/\u20B9/g, 'Rs. ')
    .replace(/\u2212/g, '-')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2022\u00B7]/g, '|')
    .replace(/\u00A0/g, ' ')
    .replace(/[^\x0A\x20-\x7E\xA0-\xFF]/g, '');
}

export function pdfDisplay(value: NumericInput | undefined): string {
  return pdfSafeText(value).replace(/\s+/g, ' ').trim() || MISSING;
}

export function pdfInr(value: number): string {
  return pdfSafeText(inr(value));
}

export function pdfInrShort(value: number): string {
  return pdfSafeText(inrShort(value));
}

export function pdfMoneyInput(value: NumericInput | undefined): string {
  const raw = value?.toString().trim();
  const amount = Number(raw);
  return raw && Number.isFinite(amount) ? pdfInr(amount) : MISSING;
}

export function maskPanValue(pan?: string): string {
  const normalized = pdfSafeText(pan).trim().toUpperCase();
  if (!normalized) return MISSING;
  if (normalized.length <= 4) return 'X'.repeat(normalized.length);
  return 'X'.repeat(normalized.length - 4) + normalized.slice(-4);
}

function breakLongWord(word: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const chunks: string[] = [];
  let current = '';
  for (const ch of word) {
    const candidate = current + ch;
    if (current && font.widthOfTextAtSize(candidate, size) > maxWidth) {
      chunks.push(current);
      current = ch;
    } else {
      current = candidate;
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

export function wrapLines(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const safe = pdfSafeText(text);
  if (!safe.trim()) return [];
  const paragraphs = safe.split(/\r?\n/);
  const lines: string[] = [];

  for (const paragraph of paragraphs) {
    const words = paragraph.trim().split(/\s+/).filter(Boolean);
    if (!words.length) continue;

    let line = '';
    for (const word of words) {
      const candidate = line ? `${line} ${word}` : word;
      if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
        line = candidate;
        continue;
      }
      if (line) {
        lines.push(line);
        line = '';
      }
      if (font.widthOfTextAtSize(word, size) <= maxWidth) {
        line = word;
      } else {
        const pieces = breakLongWord(word, font, size, maxWidth);
        lines.push(...pieces.slice(0, -1));
        line = pieces[pieces.length - 1] ?? '';
      }
    }
    if (line) lines.push(line);
  }

  return lines;
}

export function truncateLines(
  lines: string[],
  maxLines: number,
  font: PDFFont,
  size: number,
  maxWidth: number,
): string[] {
  if (lines.length <= maxLines) return lines;
  const kept = lines.slice(0, maxLines);
  let last = kept[maxLines - 1] ?? '';
  const ellipsis = '...';
  while (last.length > 0 && font.widthOfTextAtSize(last + ellipsis, size) > maxWidth) {
    last = last.slice(0, -1).trimEnd();
  }
  kept[maxLines - 1] = last ? last + ellipsis : ellipsis;
  return kept;
}

export function buildApplicationPdfFilename(data: Pick<OnboardingData, 'name' | 'pan'>): string {
  return `${documentBase(data)}_application.pdf`;
}
