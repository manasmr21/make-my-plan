import { degrees, PDFDocument, rgb, StandardFonts, type PDFFont, type PDFPage, type RGB } from 'pdf-lib';
import { ASSUMP, CAT, FIRM, HEALTH, HORIZON, IAASB_TXT, PA, Q, RISK_COLORS, RISK_QUESTION_FIELDS, STD_WARN, TERM } from '../../data/policy.ts';
import type { AdviceResult, OnboardingData, RiskBand, TrafficSource } from '../../types/mmp.ts';
import type { ApplicationPdfOptions, ApplicationPdfResult } from '../../types/pdfEmail.ts';
import { calculateAdvice, parseRiskAnswer } from '../advice.ts';
import { calcAge, clamp, fmtDate, pct, planReference } from '../formatters.ts';
import {
  buildApplicationPdfFilename,
  maskPanValue,
  pdfDisplay,
  pdfInr,
  pdfInrShort,
  pdfMoneyInput,
  pdfSafeText,
  truncateLines,
  wrapLines,
} from './pdfFormatters.ts';

const PAGE_W = 595.28;
const PAGE_H = 841.89;
const MARGIN_X = 36;
const CONTENT_W = PAGE_W - MARGIN_X * 2;
const TOP_BODY_Y = 758;
const FOOTER_LINE_Y = 44;
const WATERMARK_DEFAULT = 'MAKE MY PLAN';
const ANSWER_LETTERS = 'abcde';
const TIME_RANGES = ['0 to 3 years', '3 to 7 years', 'Over 7 years'] as const;

function hexRgb(hex: string): RGB {
  const clean = hex.replace('#', '');
  return rgb(
    Number.parseInt(clean.slice(0, 2), 16) / 255,
    Number.parseInt(clean.slice(2, 4), 16) / 255,
    Number.parseInt(clean.slice(4, 6), 16) / 255,
  );
}

const C = {
  forest: hexRgb('#1E5B47'),
  forestDark: hexRgb('#10231C'),
  gold: hexRgb('#C9A24B'),
  sage: hexRgb('#E7EFEA'),
  sageSoft: hexRgb('#F3F7F4'),
  ink: hexRgb('#14211B'),
  ink2: hexRgb('#43534C'),
  muted: hexRgb('#5A6962'),
  line: hexRgb('#D3DCD5'),
  lineLight: hexRgb('#E4EAE5'),
  white: rgb(1, 1, 1),
  risk: RISK_COLORS.map(hexRgb),
};

interface PdfFonts {
  serifBold: PDFFont;
  sans: PDFFont;
  sansBold: PDFFont;
}

interface PageMeta {
  clientName: string;
  planRef: string;
  submittedLabel: string;
  watermarkText: string;
}

function drawRightText(page: PDFPage, text: string, rightX: number, y: number, font: PDFFont, size: number, color: RGB): void {
  const safe = pdfSafeText(text);
  const width = font.widthOfTextAtSize(safe, size);
  page.drawText(safe, { x: rightX - width, y, size, font, color });
}

function drawCenteredText(page: PDFPage, text: string, centerX: number, y: number, font: PDFFont, size: number, color: RGB): void {
  const safe = pdfSafeText(text);
  const width = font.widthOfTextAtSize(safe, size);
  page.drawText(safe, { x: centerX - width / 2, y, size, font, color });
}

function drawWatermark(page: PDFPage, text: string, font: PDFFont): void {
  const label = pdfSafeText(text).trim() || WATERMARK_DEFAULT;
  const size = 62;
  const angleDeg = 38;
  const rad = (angleDeg * Math.PI) / 180;
  const textWidth = font.widthOfTextAtSize(label, size);
  const textHeight = font.heightAtSize(size, { descender: false });
  const cx = textWidth / 2;
  const cy = textHeight / 2;
  const rx = cx * Math.cos(rad) - cy * Math.sin(rad);
  const ry = cx * Math.sin(rad) + cy * Math.cos(rad);

  page.drawText(label, {
    x: PAGE_W / 2 - rx,
    y: PAGE_H / 2 - ry,
    size,
    font,
    color: C.forest,
    opacity: 0.095,
    rotate: degrees(angleDeg),
  });
}

function drawPageChrome(page: PDFPage, fonts: PdfFonts, meta: PageMeta, pageNumber: 1 | 2 | 3): void {
  // Header left brand bar + title
  page.drawRectangle({ x: MARGIN_X, y: 782, width: 3.5, height: 24, color: C.gold });
  page.drawText('Make My Plan', { x: MARGIN_X + 10, y: 794, size: 16.5, font: fonts.serifBold, color: C.forest });
  page.drawText('Client Application Record', { x: MARGIN_X + 10, y: 782.5, size: 8, font: fonts.sans, color: C.muted });

  // Header right metadata
  drawRightText(page, `Ref: ${meta.planRef}`, PAGE_W - MARGIN_X, 796, fonts.sansBold, 8.5, C.ink);
  drawRightText(page, `Submitted: ${meta.submittedLabel}`, PAGE_W - MARGIN_X, 784, fonts.sans, 7.8, C.muted);

  // Header divider
  page.drawLine({
    start: { x: MARGIN_X, y: 774 },
    end: { x: PAGE_W - MARGIN_X, y: 774 },
    thickness: 1.8,
    color: C.forest,
  });
  page.drawLine({
    start: { x: MARGIN_X, y: 774 },
    end: { x: MARGIN_X + 78, y: 774 },
    thickness: 1.8,
    color: C.gold,
  });

  // Footer
  page.drawLine({
    start: { x: MARGIN_X, y: FOOTER_LINE_Y },
    end: { x: PAGE_W - MARGIN_X, y: FOOTER_LINE_Y },
    thickness: 0.75,
    color: C.line,
  });
  page.drawText('Make My Plan | Confidential', { x: MARGIN_X, y: 31, size: 7.5, font: fonts.sans, color: C.muted });
  drawCenteredText(page, `Applicant: ${meta.clientName}`, PAGE_W / 2, 31, fonts.sans, 7.5, C.muted);
  drawRightText(page, `Page ${pageNumber} of 3`, PAGE_W - MARGIN_X, 31, fonts.sansBold, 7.5, C.forest);
}

function drawSectionHeading(page: PDFPage, fonts: PdfFonts, badge: string, title: string, subtitle: string, y: number): number {
  const badgeW = 46;
  page.drawRectangle({ x: MARGIN_X, y: y - 3, width: badgeW, height: 15, color: C.forest });
  drawCenteredText(page, badge, MARGIN_X + badgeW / 2, y + 1.5, fonts.sansBold, 7, C.white);
  page.drawText(pdfSafeText(title), { x: MARGIN_X + badgeW + 8, y: y - 1, size: 15.5, font: fonts.serifBold, color: C.ink });
  if (subtitle) {
    page.drawText(pdfSafeText(subtitle), { x: MARGIN_X, y: y - 15, size: 8, font: fonts.sans, color: C.muted });
    return y - 26;
  }
  return y - 14;
}

function drawKeyValueTable(
  page: PDFPage,
  fonts: PdfFonts,
  title: string,
  rows: readonly (readonly [label: string, value: string, highlight?: boolean])[],
  x: number,
  topY: number,
  width: number,
  options: { rowHeight?: number; labelRatio?: number; fontSize?: number } = {},
): number {
  const rowHeight = options.rowHeight ?? 23;
  const labelRatio = options.labelRatio ?? 0.38;
  const fontSize = options.fontSize ?? 8.5;
  const labelW = width * labelRatio;
  const valueW = width - labelW - 18;

  // Section table bar
  page.drawRectangle({ x, y: topY - 18, width, height: 18, color: C.forestDark });
  page.drawText(pdfSafeText(title), { x: x + 8, y: topY - 12.2, size: 8, font: fonts.sansBold, color: C.white });

  let y = topY - 18;
  rows.forEach(([label, value, highlight], index) => {
    const safeValue = pdfSafeText(value);
    const wrapped = truncateLines(
      wrapLines(safeValue, fonts.sansBold, fontSize, valueW),
      2,
      fonts.sansBold,
      fontSize,
      valueW,
    );
    const h = wrapped.length > 1 ? Math.max(rowHeight, 10 + wrapped.length * (fontSize + 2)) : rowHeight;
    const bg = highlight ? C.sage : index % 2 === 1 ? C.sageSoft : C.white;

    page.drawRectangle({ x, y: y - h, width, height: h, color: bg });
    page.drawLine({
      start: { x, y: y - h },
      end: { x: x + width, y: y - h },
      thickness: highlight ? 0.9 : 0.5,
      color: highlight ? C.forest : C.lineLight,
    });

    const textY = y - (h - fontSize) / 2 - fontSize + 2;
    page.drawText(pdfSafeText(label), {
      x: x + 8,
      y: wrapped.length > 1 ? y - 12 : textY,
      size: fontSize,
      font: highlight ? fonts.sansBold : fonts.sans,
      color: highlight ? C.ink : C.ink2,
    });

    if (wrapped.length <= 1) {
      drawRightText(
        page,
        wrapped[0] ?? '-',
        x + width - 8,
        textY,
        fonts.sansBold,
        fontSize,
        highlight ? C.forest : C.ink,
      );
    } else {
      wrapped.forEach((line, lineIdx) => {
        drawRightText(
          page,
          line,
          x + width - 8,
          y - 11.5 - lineIdx * (fontSize + 2),
          fonts.sansBold,
          fontSize,
          highlight ? C.forest : C.ink,
        );
      });
    }
    y -= h;
  });

  // Outer border
  page.drawRectangle({
    x,
    y,
    width,
    height: topY - y,
    borderColor: C.line,
    borderWidth: 0.75,
  });

  return y;
}

function trafficLabel(source?: TrafficSource): string {
  return [source?.source, source?.medium, source?.campaign]
    .map((part) => pdfSafeText(part).trim())
    .filter(Boolean)
    .join(' / ') || 'direct';
}

function drawPage1PersonalDetails(
  page: PDFPage,
  fonts: PdfFonts,
  data: OnboardingData,
  meta: PageMeta,
  source: TrafficSource | undefined,
  age: string,
  maskPan: boolean,
  now: Date,
): void {
  let y = drawSectionHeading(
    page,
    fonts,
    'PAGE 1',
    'Personal Details',
    'Applicant identity, contact details, and compliance declarations submitted on Step 1.',
    TOP_BODY_Y,
  );

  // Applicant Highlight Card
  const cardH = 66;
  page.drawRectangle({ x: MARGIN_X, y: y - cardH, width: CONTENT_W, height: cardH, color: C.sage });
  page.drawRectangle({ x: MARGIN_X, y: y - cardH, width: 3.5, height: cardH, color: C.forest });
  page.drawText(meta.clientName, { x: MARGIN_X + 14, y: y - 24, size: 17.5, font: fonts.serifBold, color: C.ink });

  const metaCols: readonly [string, string, number][] = [
    ['PLAN REFERENCE', meta.planRef, MARGIN_X + 14],
    ['SUBMITTED ON', meta.submittedLabel, MARGIN_X + 195],
    ['TRAFFIC SOURCE', trafficLabel(source), MARGIN_X + 370],
  ];
  for (const [k, v, cx] of metaCols) {
    page.drawText(k, { x: cx, y: y - 41, size: 6.8, font: fonts.sansBold, color: C.muted });
    const trimmed = truncateLines(wrapLines(v, fonts.sansBold, 8.5, 145), 1, fonts.sansBold, 8.5, 145)[0] ?? '-';
    page.drawText(trimmed, { x: cx, y: y - 54, size: 8.5, font: fonts.sansBold, color: C.forest });
  }

  y -= cardH + 18;

  const panRaw = pdfSafeText(data.pan).trim().toUpperCase();
  const panDisplay = maskPan ? maskPanValue(panRaw) : panRaw || '-';
  const mobileRaw = pdfDisplay(data.mobile);
  const mobileDisplay = /^[6-9]\d{9}$/.test(mobileRaw) ? `+91 ${mobileRaw}` : mobileRaw;

  y = drawKeyValueTable(
    page,
    fonts,
    '1A. Identity & Personal Information',
    [
      ['Full name (as per PAN)', pdfDisplay(data.name)],
      ['PAN', panDisplay, true],
      ['Date of birth', pdfSafeText(fmtDate(data.dob?.trim()))],
      ['Age', age ? `${age} years` : '-'],
      ['Gender', pdfDisplay(data.gender)],
      ["Father's or spouse's name", pdfDisplay(data.fsn)],
    ],
    MARGIN_X,
    y,
    CONTENT_W,
    { rowHeight: 24, labelRatio: 0.36, fontSize: 8.8 },
  );

  y -= 16;

  y = drawKeyValueTable(
    page,
    fonts,
    '1B. Contact & Residential Address',
    [
      ['Email address', pdfDisplay(data.email)],
      ['Mobile number', mobileDisplay],
      ['City', pdfDisplay(data.city)],
      ['State', pdfDisplay(data.state)],
      ['Pincode', pdfDisplay(data.pin)],
    ],
    MARGIN_X,
    y,
    CONTENT_W,
    { rowHeight: 24, labelRatio: 0.36, fontSize: 8.8 },
  );

  y -= 16;

  drawKeyValueTable(
    page,
    fonts,
    '1C. Declarations & Submission Audit',
    [
      ['Contact & SEBI record consent', data.consent === true ? 'Confirmed by applicant' : 'Not confirmed'],
      ['Resident individual & 10+ yr horizon eligibility', data.elig === true ? 'Confirmed by applicant' : 'Not confirmed'],
      ['Step 1 (Personal details) completed', pdfSafeText(fmtDate(data.ts?.details, true))],
      ['Application submitted', pdfSafeText(fmtDate(data.ts?.profile ?? now.toISOString(), true))],
    ],
    MARGIN_X,
    y,
    CONTENT_W,
    { rowHeight: 24, labelRatio: 0.48, fontSize: 8.5 },
  );
}

function drawRiskMeter(page: PDFPage, fonts: PdfFonts, score: number, topY: number): number {
  const barY = topY - 22;
  const barH = 9;
  const gap = 2;
  const totalGaps = gap * (CAT.length - 1);
  const usableW = CONTENT_W - totalGaps;

  // Score pin
  const pinRatio = clamp((score - 30) / 90, 0.03, 0.97);
  const pinX = MARGIN_X + pinRatio * CONTENT_W;
  drawCenteredText(page, String(score), pinX, barY + barH + 7, fonts.sansBold, 8, C.ink);
  page.drawLine({
    start: { x: pinX, y: barY + barH + 5 },
    end: { x: pinX, y: barY + barH + 1 },
    thickness: 1.5,
    color: C.ink,
  });
  page.drawLine({
    start: { x: pinX - 3, y: barY + barH + 4 },
    end: { x: pinX, y: barY + barH + 0.8 },
    thickness: 1.2,
    color: C.ink,
  });
  page.drawLine({
    start: { x: pinX + 3, y: barY + barH + 4 },
    end: { x: pinX, y: barY + barH + 0.8 },
    thickness: 1.2,
    color: C.ink,
  });

  // 4 proportional colored segments
  let segX = MARGIN_X;
  CAT.forEach((bandItem, index) => {
    const start = bandItem.min === 30 ? bandItem.min : bandItem.min - 0.5;
    const end = bandItem.max === 120 ? bandItem.max : bandItem.max + 0.5;
    const segW = ((end - start) / 90) * usableW;
    const active = score >= bandItem.min && score <= bandItem.max;

    page.drawRectangle({
      x: segX,
      y: barY,
      width: segW,
      height: barH,
      color: C.risk[index],
    });
    if (active) {
      page.drawRectangle({
        x: segX,
        y: barY,
        width: segW,
        height: barH,
        borderColor: C.ink,
        borderWidth: 1,
      });
    }

    const labelColor = active ? C.ink : C.muted;
    const labelFont = active ? fonts.sansBold : fonts.sans;
    page.drawText(pdfSafeText(bandItem.name), { x: segX, y: barY - 9.5, size: 6.8, font: labelFont, color: labelColor });
    page.drawText(`${bandItem.min} - ${bandItem.max}`, { x: segX, y: barY - 17.5, size: 6.5, font: fonts.sans, color: C.muted });

    segX += segW + gap;
  });

  return barY - 24;
}

function drawPage2RiskProfile(
  page: PDFPage,
  fonts: PdfFonts,
  data: OnboardingData,
  score: number,
  category: RiskBand,
): void {
  let y = drawSectionHeading(page, fonts, 'PAGE 2', 'Risk Score & Profile', '', TOP_BODY_Y);
  y -= 4;

  // Hero Risk Summary Card
  const heroH = 78;
  page.drawRectangle({ x: MARGIN_X, y: y - heroH, width: CONTENT_W, height: heroH, color: C.sage });
  page.drawRectangle({ x: MARGIN_X, y: y - heroH, width: 3.5, height: heroH, color: C.forest });

  // Score left column
  const scoreColW = 118;
  const scoreStr = String(score);
  page.drawText(scoreStr, { x: MARGIN_X + 14, y: y - 34, size: 28, font: fonts.serifBold, color: C.forest });
  const scoreW = fonts.serifBold.widthOfTextAtSize(scoreStr, 28);
  page.drawText('/ 120', { x: MARGIN_X + 18 + scoreW, y: y - 30, size: 10.5, font: fonts.sansBold, color: C.ink2 });
  page.drawText(`Band: ${category.min} - ${category.max}`, { x: MARGIN_X + 14, y: y - 49, size: 7.5, font: fonts.sans, color: C.muted });
  page.drawText(`MMP Tier: ${category.mmp}`, { x: MARGIN_X + 14, y: y - 62, size: 7.8, font: fonts.sansBold, color: C.forestDark });

  // Divider inside hero card
  page.drawLine({
    start: { x: MARGIN_X + scoreColW, y: y - 10 },
    end: { x: MARGIN_X + scoreColW, y: y - heroH + 10 },
    thickness: 0.75,
    color: C.line,
  });

  // Category details right column
  const detailX = MARGIN_X + scoreColW + 12;
  const detailW = CONTENT_W - scoreColW - 22;
  page.drawText(pdfSafeText(category.name), { x: detailX, y: y - 20, size: 14, font: fonts.serifBold, color: C.ink });
  const descLines = truncateLines(wrapLines(category.desc, fonts.sans, 7.8, detailW), 2, fonts.sans, 7.8, detailW);
  descLines.forEach((line, i) => {
    page.drawText(line, { x: detailX, y: y - 33 - i * 9.5, size: 7.8, font: fonts.sans, color: C.ink });
  });
  const stratStartY = y - 33 - descLines.length * 9.5 - 3;
  const stratLines = truncateLines(wrapLines(`Strategy: ${category.strategy}`, fonts.sans, 7.3, detailW), 3, fonts.sans, 7.3, detailW);
  stratLines.forEach((line, i) => {
    page.drawText(line, { x: detailX, y: stratStartY - i * 8.8, size: 7.3, font: fonts.sans, color: C.ink2 });
  });

  y -= heroH + 4;

  // Vector Risk Meter
  y = drawRiskMeter(page, fonts, score, y);

  // Recommended Model Portfolios (3 horizontal cards)
  const cardGap = 10;
  const pfW = (CONTENT_W - cardGap * 2) / 3;
  const pfH = 38;
  category.p.forEach((key, index) => {
    const cx = MARGIN_X + index * (pfW + cardGap);
    page.drawRectangle({ x: cx, y: y - pfH, width: pfW, height: pfH, color: C.white, borderColor: C.line, borderWidth: 0.75 });
    page.drawRectangle({ x: cx, y: y - 2.2, width: pfW, height: 2.2, color: C.forest });
    page.drawText(pdfSafeText(`${HORIZON[index][0]} (${TIME_RANGES[index]})`), {
      x: cx + 8,
      y: y - 13.5,
      size: 6.8,
      font: fonts.sans,
      color: C.muted,
    });
    page.drawText(`Portfolio ${key}`, {
      x: cx + 8,
      y: y - 29.5,
      size: 13,
      font: fonts.serifBold,
      color: C.forest,
    });
  });

  y -= pfH + 10;

  // 15-Question Breakdown Table
  const tableHeaderH = 16;
  const totalRowH = 19;
  const availableForRows = y - tableHeaderH - totalRowH - (FOOTER_LINE_Y + 10);
  const colNumW = 22;
  const colPtsW = 42;
  const colTextW = CONTENT_W - colNumW - colPtsW - 14;

  const buildRows = (qSize: number, aSize: number, qLead: number, aLead: number, padY: number) =>
    Q.map(([question, options], index) => {
      const answer = parseRiskAnswer(data[RISK_QUESTION_FIELDS[index]], index);
      const qLines = truncateLines(wrapLines(question, fonts.sans, qSize, colTextW), 2, fonts.sans, qSize, colTextW);
      const optionText = answer ? `${ANSWER_LETTERS[answer - 1]}) ${options[answer - 1]}` : 'Unanswered';
      const aLines = truncateLines(wrapLines(optionText, fonts.sansBold, aSize, colTextW), 2, fonts.sansBold, aSize, colTextW);
      const h = padY * 2 + qLines.length * qLead + aLines.length * aLead + 1.5;
      return { index: index + 1, qLines, aLines, points: answer ? answer * 2 : 0, h };
    });

  let qSize = 7.2;
  let aSize = 6.9;
  let qLead = 8.4;
  let aLead = 8.0;
  let padY = 3.2;
  let rows = buildRows(qSize, aSize, qLead, aLead, padY);
  let totalRowsH = rows.reduce((sum, r) => sum + r.h, 0);

  if (totalRowsH > availableForRows) {
    qSize = 6.7;
    aSize = 6.5;
    qLead = 7.7;
    aLead = 7.4;
    padY = 2.2;
    rows = buildRows(qSize, aSize, qLead, aLead, padY);
    totalRowsH = rows.reduce((sum, r) => sum + r.h, 0);
  }

  // Table header bar
  const tableTopY = y;
  page.drawRectangle({ x: MARGIN_X, y: y - tableHeaderH, width: CONTENT_W, height: tableHeaderH, color: C.forestDark });
  page.drawText('#', { x: MARGIN_X + 7, y: y - 11.2, size: 7.5, font: fonts.sansBold, color: C.white });
  page.drawText('Risk Questionnaire (15 Questions) & Selected Answer', {
    x: MARGIN_X + colNumW + 4,
    y: y - 11.2,
    size: 7.5,
    font: fonts.sansBold,
    color: C.white,
  });
  drawRightText(page, 'Points', PAGE_W - MARGIN_X - 7, y - 11.2, fonts.sansBold, 7.5, C.white);
  y -= tableHeaderH;

  rows.forEach((row, idx) => {
    const bg = idx % 2 === 1 ? C.sageSoft : C.white;
    page.drawRectangle({ x: MARGIN_X, y: y - row.h, width: CONTENT_W, height: row.h, color: bg });
    page.drawLine({
      start: { x: MARGIN_X, y: y - row.h },
      end: { x: PAGE_W - MARGIN_X, y: y - row.h },
      thickness: 0.45,
      color: C.lineLight,
    });

    const firstLineY = y - padY - qSize + 0.5;
    page.drawText(String(row.index), { x: MARGIN_X + 7, y: firstLineY, size: qSize, font: fonts.sansBold, color: C.forest });

    row.qLines.forEach((line, lineIdx) => {
      page.drawText(line, {
        x: MARGIN_X + colNumW + 4,
        y: firstLineY - lineIdx * qLead,
        size: qSize,
        font: fonts.sans,
        color: C.ink,
      });
    });

    const answerStartY = firstLineY - row.qLines.length * qLead - 1.2;
    row.aLines.forEach((line, lineIdx) => {
      page.drawText(line, {
        x: MARGIN_X + colNumW + 4,
        y: answerStartY - lineIdx * aLead,
        size: aSize,
        font: fonts.sansBold,
        color: C.ink2,
      });
    });

    drawRightText(page, String(row.points), PAGE_W - MARGIN_X - 7, firstLineY, fonts.sansBold, 7.6, C.ink);
    y -= row.h;
  });

  // Total Row
  page.drawRectangle({ x: MARGIN_X, y: y - totalRowH, width: CONTENT_W, height: totalRowH, color: C.sage });
  page.drawLine({
    start: { x: MARGIN_X, y },
    end: { x: PAGE_W - MARGIN_X, y },
    thickness: 1.1,
    color: C.forest,
  });
  page.drawText('Total Risk Score', { x: MARGIN_X + colNumW + 4, y: y - 12.8, size: 8.5, font: fonts.sansBold, color: C.ink });
  drawRightText(page, `${score} / 120`, PAGE_W - MARGIN_X - 7, y - 12.8, fonts.sansBold, 9, C.forest);
  y -= totalRowH;

  // Outer frame
  page.drawRectangle({
    x: MARGIN_X,
    y,
    width: CONTENT_W,
    height: tableTopY - y,
    borderColor: C.line,
    borderWidth: 0.75,
  });

  void totalRowsH;
}

function drawAdviceCardFrame(
  page: PDFPage,
  fonts: PdfFonts,
  x: number,
  topY: number,
  width: number,
  height: number,
  stepLabel: string,
  title: string,
): number {
  page.drawRectangle({ x, y: topY - height, width, height, color: C.white, borderColor: C.line, borderWidth: 0.75 });
  page.drawRectangle({ x, y: topY - 2.4, width, height: 2.4, color: C.forest });
  page.drawText(stepLabel, { x: x + 10, y: topY - 14, size: 6.8, font: fonts.sansBold, color: C.gold });
  page.drawText(pdfSafeText(title), { x: x + 10, y: topY - 26, size: 11, font: fonts.serifBold, color: C.ink });
  return topY - 34;
}

function drawPage3FinancialDetails(
  page: PDFPage,
  fonts: PdfFonts,
  data: OnboardingData,
  plan: AdviceResult,
  category: RiskBand,
): void {
  let y = drawSectionHeading(
    page,
    fonts,
    'PAGE 3',
    'Financial Details & Calculated Plan',
    'Submitted insurance and emergency fund inputs along with calculated plan recommendations.',
    TOP_BODY_Y,
  );

  // Part A: 2-Column Submitted Inputs Tables
  const colGap = 13;
  const colW = (CONTENT_W - colGap) / 2;
  const rightX = MARGIN_X + colW + colGap;

  const leftBottomY = drawKeyValueTable(
    page,
    fonts,
    '3A. Insurance & Net Worth Inputs',
    [
      ['Post-tax annual income', pdfMoneyInput(data.inc_post)],
      ['Metro city', pdfDisplay(data.metro)],
      ['Planned retirement age', data.ret_age ? `${pdfDisplay(data.ret_age)} years` : '-'],
      ['Monthly expenses (excl. EMIs)', pdfMoneyInput(data.mexp)],
      ['Total loans outstanding', pdfMoneyInput(data.loan)],
      ['Existing life cover', pdfMoneyInput(data.cover)],
      ["Dependents' future goals", pdfMoneyInput(data.goal)],
      ['Total assets', pdfMoneyInput(data.assets)],
      ['Net worth (assets - loans)', pdfInr(plan.netWorth), true],
    ],
    MARGIN_X,
    y,
    colW,
    { rowHeight: 19, labelRatio: 0.56, fontSize: 7.8 },
  );

  let rightY = drawKeyValueTable(
    page,
    fonts,
    '3B. Emergency Fund Inputs',
    [
      ['Dependents', pdfDisplay(data.dep)],
      ['Industry outlook', pdfDisplay(data.ind4)],
      ['Income source', pdfDisplay(data.src)],
      ['Number of income sources', data.src === 'Business' ? '-' : pdfDisplay(data.nsrc)],
      ['Monthly EMIs', pdfMoneyInput(data.emi)],
      ['Monthly outgoings (exp + EMI)', pdfInr(plan.outflow), true],
    ],
    rightX,
    y,
    colW,
    { rowHeight: 19, labelRatio: 0.54, fontSize: 7.8 },
  );

  // Quick Profile Snapshot box filling right column neatly down to leftBottomY
  rightY -= 8;
  const snapH = Math.max(46, rightY - leftBottomY);
  page.drawRectangle({ x: rightX, y: leftBottomY, width: colW, height: snapH, color: C.sage });
  page.drawRectangle({ x: rightX, y: leftBottomY, width: 3, height: snapH, color: C.gold });
  const yearsLeft = Math.max(0, plan.ret - plan.age);
  page.drawText('PLAN SNAPSHOT', { x: rightX + 10, y: leftBottomY + snapH - 13, size: 6.8, font: fonts.sansBold, color: C.forest });
  page.drawText(`Years to retirement: ${yearsLeft} yrs (Age ${plan.age} -> ${plan.ret})`, {
    x: rightX + 10,
    y: leftBottomY + snapH - 25,
    size: 7.6,
    font: fonts.sans,
    color: C.ink,
  });
  page.drawText(`Model portfolios: Short ${category.p[0]} | Med ${category.p[1]} | Long ${category.p[2]}`, {
    x: rightX + 10,
    y: leftBottomY + snapH - 36,
    size: 7.6,
    font: fonts.sansBold,
    color: C.forestDark,
  });

  // Part B: 2x2 Calculated Recommendations Grid
  y = leftBottomY - 14;
  page.drawText('CALCULATED PLAN RECOMMENDATIONS', { x: MARGIN_X, y: y - 2, size: 8, font: fonts.sansBold, color: C.forest });
  y -= 10;

  // Row 1 Cards: Emergency Fund + Health Insurance
  const row1H = 156;
  let cy = drawAdviceCardFrame(page, fonts, MARGIN_X, y, colW, row1H, 'STEP 1', 'Emergency Fund');
  page.drawText(pdfInr(plan.fund), { x: MARGIN_X + 10, y: cy - 11, size: 16.5, font: fonts.serifBold, color: C.forest });
  page.drawText(`${plan.ef.months} months of ${pdfInr(plan.outflow)}/mo outgoings`, {
    x: MARGIN_X + 10,
    y: cy - 24,
    size: 7.5,
    font: fonts.sansBold,
    color: C.ink2,
  });
  cy -= 36;
  page.drawText('Months breakdown:', { x: MARGIN_X + 10, y: cy, size: 7.2, font: fonts.sansBold, color: C.muted });
  cy -= 11;
  plan.ef.parts.forEach((part, idx) => {
    const tag = idx === 0 ? `${part.m} mo` : `+${part.m} mo`;
    page.drawText(tag, { x: MARGIN_X + 10, y: cy, size: 7.5, font: fonts.sansBold, color: part.m ? C.forest : C.muted });
    page.drawText(pdfSafeText(part.lab), { x: MARGIN_X + 42, y: cy, size: 7.5, font: fonts.sans, color: C.ink });
    cy -= 11.5;
  });

  cy = drawAdviceCardFrame(page, fonts, rightX, y, colW, row1H, 'STEP 2A', 'Health Insurance');
  page.drawText(pdfInrShort(plan.hcover), { x: rightX + 10, y: cy - 11, size: 16.5, font: fonts.serifBold, color: C.forest });
  const healthBasis = `Minimum cover (income ${plan.inc > 1500000 ? 'above' : 'up to'} Rs. 15 lakh, ${plan.metro ? 'metro' : 'non-metro'}).`;
  const hbLines = wrapLines(healthBasis, fonts.sans, 7.4, colW - 20);
  hbLines.forEach((line, idx) => {
    page.drawText(line, { x: rightX + 10, y: cy - 24 - idx * 9, size: 7.4, font: fonts.sans, color: C.ink2 });
  });
  cy -= 28 + hbLines.length * 9 + 4;
  page.drawText('Plans to compare:', { x: rightX + 10, y: cy, size: 7.3, font: fonts.sansBold, color: C.muted });
  cy -= 11;
  HEALTH[plan.hb].forEach((planName, idx) => {
    const line = truncateLines(wrapLines(`${idx + 1}. ${planName}`, fonts.sans, 7.6, colW - 20), 1, fonts.sans, 7.6, colW - 20)[0] ?? '';
    page.drawText(line, { x: rightX + 10, y: cy, size: 7.6, font: fonts.sans, color: C.ink });
    cy -= 12;
  });

  // Row 2 Cards: Term Life Insurance + Personal Accident
  y -= row1H + 10;
  const row2H = 200;

  cy = drawAdviceCardFrame(page, fonts, MARGIN_X, y, colW, row2H, 'STEP 2B', 'Term Life Insurance');
  const termHero = plan.termCover ? pdfInrShort(plan.termCover) : 'Nil';
  page.drawText(termHero, { x: MARGIN_X + 10, y: cy - 11, size: 16.5, font: fonts.serifBold, color: C.forest });
  page.drawText(plan.termCover ? 'Recommended additional cover (rounded up)' : 'Existing cover and assets are sufficient', {
    x: MARGIN_X + 10,
    y: cy - 23,
    size: 7.2,
    font: fonts.sans,
    color: C.ink2,
  });
  cy -= 34;

  const hlvRows: readonly [string, string, boolean?][] = [
    [`Expenses to ret. at ${plan.ret} (HLV)`, pdfInrShort(plan.hlv)],
    ['Add: Loans outstanding', pdfInrShort(plan.loan)],
    ["Add: Dependents' goals", pdfInrShort(plan.goal)],
    ['Less: Existing life cover', pdfInrShort(plan.cover)],
    ['Less: Total assets', pdfInrShort(plan.assets)],
    ['Net cover needed', plan.need > 0 ? pdfInr(plan.need) : 'Nil', true],
  ];
  for (const [label, val, bold] of hlvRows) {
    if (bold) {
      page.drawLine({
        start: { x: MARGIN_X + 10, y: cy + 8 },
        end: { x: MARGIN_X + colW - 10, y: cy + 8 },
        thickness: 0.7,
        color: C.ink,
      });
    }
    page.drawText(pdfSafeText(label), {
      x: MARGIN_X + 10,
      y: cy - 1,
      size: 7.2,
      font: bold ? fonts.sansBold : fonts.sans,
      color: bold ? C.ink : C.ink2,
    });
    drawRightText(page, val, MARGIN_X + colW - 10, cy - 1, bold ? fonts.sansBold : fonts.sans, 7.2, C.ink);
    cy -= 11;
  }

  if (plan.termCover > 0) {
    cy -= 4;
    page.drawText('Plans to compare:', { x: MARGIN_X + 10, y: cy, size: 7.1, font: fonts.sansBold, color: C.muted });
    cy -= 10;
    TERM.forEach(([planName], idx) => {
      const line = truncateLines(wrapLines(`${idx + 1}. ${planName}`, fonts.sans, 7.2, colW - 20), 1, fonts.sans, 7.2, colW - 20)[0] ?? '';
      page.drawText(line, { x: MARGIN_X + 10, y: cy, size: 7.2, font: fonts.sans, color: C.ink });
      cy -= 10.5;
    });
  }

  cy = drawAdviceCardFrame(page, fonts, rightX, y, colW, row2H, 'STEP 2C', 'Personal Accident Cover');
  const paHero = plan.pa ? pdfInrShort(plan.pa) : 'Nil';
  page.drawText(paHero, { x: rightX + 10, y: cy - 11, size: 16.5, font: fonts.serifBold, color: C.forest });
  const paBasis = plan.pa
    ? `Minimum cover for post-tax income ${plan.inc > 1500000 ? 'above Rs. 15 lakh' : 'from Rs. 7.5 lakh to Rs. 15 lakh'}.`
    : 'Not needed while take-home income is below Rs. 7.5 lakh. Revisit as income grows.';
  const paLines = wrapLines(paBasis, fonts.sans, 7.5, colW - 20);
  paLines.forEach((line, idx) => {
    page.drawText(line, { x: rightX + 10, y: cy - 24 - idx * 9.5, size: 7.5, font: fonts.sans, color: C.ink2 });
  });
  cy -= 28 + paLines.length * 9.5 + 8;

  if (plan.pa > 0) {
    page.drawText('Plans to compare:', { x: rightX + 10, y: cy, size: 7.3, font: fonts.sansBold, color: C.muted });
    cy -= 11;
    PA.forEach(([planName], idx) => {
      const line = truncateLines(wrapLines(`${idx + 1}. ${planName}`, fonts.sans, 7.6, colW - 20), 1, fonts.sans, 7.6, colW - 20)[0] ?? '';
      page.drawText(line, { x: rightX + 10, y: cy, size: 7.6, font: fonts.sans, color: C.ink });
      cy -= 12;
    });
  }

  // Part C: Assumptions & Disclosures Footer Box
  const discTopY = y - row2H - 12;
  const discH = 66;
  const discBottomY = Math.max(FOOTER_LINE_Y + 10, discTopY - discH);
  const actualDiscH = discTopY - discBottomY;
  if (actualDiscH >= 48) {
    page.drawRectangle({ x: MARGIN_X, y: discBottomY, width: CONTENT_W, height: actualDiscH, color: C.sageSoft, borderColor: C.line, borderWidth: 0.6 });
    const innerW = CONTENT_W - 18;
    let dy = discTopY - 12;
    const assumpLine = `Assumptions: HLV uses ${pct(ASSUMP.inflation)}% inflation and ${pct(ASSUMP.equity)}% long-term equity return; term cover rounded up to nearest Rs. 5 lakh.`;
    page.drawText(pdfSafeText(assumpLine), { x: MARGIN_X + 9, y: dy, size: 6.8, font: fonts.sansBold, color: C.ink });
    dy -= 11;
    const discLines = truncateLines(wrapLines(`${STD_WARN} ${IAASB_TXT}`, fonts.sans, 6.5, innerW), 3, fonts.sans, 6.5, innerW);
    discLines.forEach((line) => {
      page.drawText(line, { x: MARGIN_X + 9, y: dy, size: 6.5, font: fonts.sans, color: C.ink2 });
      dy -= 9;
    });
    page.drawText(
      pdfSafeText(`SEBI Reg. No. ${FIRM.regNo} | BSE Enlistment No. ${FIRM.bse} | Tel ${FIRM.phone} | ${FIRM.email}`),
      { x: MARGIN_X + 9, y: discBottomY + 8, size: 6.5, font: fonts.sansBold, color: C.muted },
    );
  }
}

export async function buildApplicationPdf(
  data: OnboardingData,
  source?: TrafficSource,
  options: ApplicationPdfOptions = {},
): Promise<ApplicationPdfResult> {
  const { maskPan = false, now = new Date(), watermarkText = WATERMARK_DEFAULT } = options;
  const age = data.age?.toString().trim() || calcAge(data.dob, now);
  const plan = calculateAdvice({ ...data, age });
  const { cat, score } = plan;

  if (!cat || score === null) {
    throw new Error('A completed 15-question risk profile is required to generate the application PDF.');
  }

  const pan = data.pan?.trim().toUpperCase();
  const planRef = planReference({ ts: data.ts, pan: pan && pan.length > 4 ? pan : undefined }, now);
  const submittedLabel = pdfSafeText(fmtDate(data.ts?.profile ?? now.toISOString(), true));
  const meta: PageMeta = {
    clientName: pdfDisplay(data.name),
    planRef: pdfSafeText(planRef),
    submittedLabel,
    watermarkText,
  };

  const doc = await PDFDocument.create();
  doc.setTitle(`Make My Plan Application - ${meta.clientName} (${meta.planRef})`);
  doc.setSubject('Make My Plan Client Application');
  doc.setCreator('Make My Plan');
  doc.setProducer('Make My Plan');
  doc.setCreationDate(now);

  const fonts: PdfFonts = {
    serifBold: await doc.embedFont(StandardFonts.TimesRomanBold),
    sans: await doc.embedFont(StandardFonts.Helvetica),
    sansBold: await doc.embedFont(StandardFonts.HelveticaBold),
  };

  // Page 1: Personal Details
  const page1 = doc.addPage([PAGE_W, PAGE_H]);
  drawPageChrome(page1, fonts, meta, 1);
  drawPage1PersonalDetails(page1, fonts, data, meta, source, age, maskPan, now);
  drawWatermark(page1, meta.watermarkText, fonts.sansBold);

  // Page 2: Risk Score & Profile
  const page2 = doc.addPage([PAGE_W, PAGE_H]);
  drawPageChrome(page2, fonts, meta, 2);
  drawPage2RiskProfile(page2, fonts, data, score, cat);
  drawWatermark(page2, meta.watermarkText, fonts.sansBold);

  // Page 3: Financial Details & Calculated Plan
  const page3 = doc.addPage([PAGE_W, PAGE_H]);
  drawPageChrome(page3, fonts, meta, 3);
  drawPage3FinancialDetails(page3, fonts, data, plan, cat);
  drawWatermark(page3, meta.watermarkText, fonts.sansBold);

  const bytes = await doc.save();

  return {
    bytes,
    filename: buildApplicationPdfFilename(data),
    planReference: planRef,
    pageCount: 3,
  };
}
