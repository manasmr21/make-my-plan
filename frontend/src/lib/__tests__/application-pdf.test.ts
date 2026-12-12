import assert from 'node:assert/strict';
import { test } from 'node:test';
import { inflateSync } from 'node:zlib';
import { PDFArray, PDFDocument, PDFName, PDFRawStream } from 'pdf-lib';

import { SAMPLE } from '../../data/policy.ts';
import type { OnboardingData } from '../../types/mmp.ts';
import { buildApplicationPdf } from '../pdf/applicationPdf.ts';
import { pdfSafeText } from '../pdf/pdfFormatters.ts';

const now = new Date('2026-12-09T05:15:00.000Z');
const source = { source: 'newsletter', medium: 'email', campaign: 'launch' };

const fullApplication: OnboardingData = {
  ...SAMPLE,
  name: 'Ananya Deshmukh',
  pan: ' abcde1234f ',
  dob: '1999-04-15',
  gender: 'Female',
  fsn: 'Rajesh Deshmukh',
  state: 'Odisha',
  city: 'Bhubaneswar',
  metro: 'No',
  pin: '751001',
  mobile: '9876543210',
  email: 'ananya.deshmukh@example.test',
  consent: true,
  elig: true,
  scored: true,
  ts: {
    details: '2026-12-09T05:10:00.000Z',
    profile: '2026-12-09T05:15:00.000Z',
  },
};

function decodeHexPdfStrings(streamText: string): string {
  const chunks: string[] = [];
  for (const match of streamText.matchAll(/<([0-9A-Fa-f]+)>\s*Tj/g)) {
    const hex = match[1];
    if (hex && hex.length % 2 === 0) {
      chunks.push(Buffer.from(hex, 'hex').toString('latin1'));
    }
  }
  return chunks.join('\n');
}

function extractPageText(doc: PDFDocument, pageIndex: number): string {
  const page = doc.getPage(pageIndex);
  const contents = page.node.get(PDFName.of('Contents'));
  const streams: PDFRawStream[] = [];

  if (contents instanceof PDFRawStream) {
    streams.push(contents);
  } else if (contents instanceof PDFArray) {
    for (let i = 0; i < contents.size(); i++) {
      const ref = contents.get(i);
      const looked = doc.context.lookup(ref);
      if (looked instanceof PDFRawStream) streams.push(looked);
    }
  } else if (contents) {
    const looked = doc.context.lookup(contents);
    if (looked instanceof PDFRawStream) streams.push(looked);
  }

  return streams
    .map((stream) => {
      const raw = Buffer.from(stream.contents);
      let decoded: string;
      try {
        decoded = inflateSync(raw).toString('latin1');
      } catch {
        decoded = raw.toString('latin1');
      }
      return decodeHexPdfStrings(decoded);
    })
    .join('\n');
}

test('generates a compact 3-page A4 PDF with MAKE MY PLAN watermark on every page', async () => {
  const result = await buildApplicationPdf(fullApplication, source, { now });

  assert.equal(result.pageCount, 3);
  assert.equal(result.planReference, 'MMP-20261209-234F');
  assert.equal(result.filename, 'Ananya_Deshmukh_ABCDE1234F_MMP_application.pdf');
  assert.equal(Buffer.from(result.bytes.subarray(0, 5)).toString('ascii'), '%PDF-');
  assert.ok(result.bytes.length > 2_000 && result.bytes.length < 100_000, `Unexpected PDF size: ${result.bytes.length}`);

  const loaded = await PDFDocument.load(result.bytes);
  assert.equal(loaded.getPageCount(), 3);

  for (let i = 0; i < 3; i++) {
    const { width, height } = loaded.getPage(i).getSize();
    assert.ok(Math.abs(width - 595.28) < 0.5);
    assert.ok(Math.abs(height - 841.89) < 0.5);

    const text = extractPageText(loaded, i);
    assert.ok(text.includes('Submitted: 9 Dec 2026, 10:45 am IST'), `Missing IST submission time on page ${i + 1}`);
    assert.ok(text.includes('MAKE MY PLAN'), `Missing MAKE MY PLAN watermark on page ${i + 1}`);
    assert.ok(text.includes(`Page ${i + 1} of 3`), `Missing page number on page ${i + 1}`);
    assert.equal(text.includes('ARTHA ADVISORY'), false, `Watermark must not contain Artha Advisory on page ${i + 1}`);
  }
});

test('shows the Indian calendar date for an application submitted after midnight in India', async () => {
  const result = await buildApplicationPdf({
    ...fullApplication,
    ts: {
      details: '2026-12-08T18:25:00.000Z',
      profile: '2026-12-08T18:45:00.000Z',
    },
  }, source, { now });
  const loaded = await PDFDocument.load(result.bytes);
  const page1 = extractPageText(loaded, 0);

  assert.match(page1, /Step 1 \(Personal details\) completed\n8 Dec 2026, 11:55 pm IST/);
  assert.match(page1, /Application submitted\n9 Dec 2026, 12:15 am IST/);
});

test('divides Personal Details, Risk Score, and Financial Details cleanly across pages 1, 2, and 3', async () => {
  const result = await buildApplicationPdf(fullApplication, source, { now });
  const loaded = await PDFDocument.load(result.bytes);

  const page1 = extractPageText(loaded, 0);
  assert.ok(page1.includes('Personal Details'));
  assert.ok(page1.includes('Ananya Deshmukh'));
  assert.ok(page1.includes('ABCDE1234F'));
  assert.ok(page1.includes('ananya.deshmukh@example.test'));
  assert.ok(page1.includes('+91 9876543210'));
  assert.ok(page1.includes('Confirmed by applicant'));

  const page2 = extractPageText(loaded, 1);
  assert.ok(page2.includes('Risk Score & Profile'));
  assert.ok(page2.includes('78'));
  assert.ok(page2.includes('Moderately aggressive'));
  assert.ok(page2.includes('Portfolio B'));
  assert.ok(page2.includes('Portfolio E'));
  assert.ok(page2.includes('Portfolio H'));
  assert.ok(page2.includes('Total Risk Score'));
  assert.ok(page2.includes('78 / 120'));

  const page3 = extractPageText(loaded, 2);
  assert.ok(page3.includes('Financial Details & Calculated Plan'));
  assert.ok(page3.includes('Rs. 9,60,000'));
  assert.ok(page3.includes('Rs. 2,80,000'));
  assert.ok(page3.includes('Rs. 10 lakh'));
  assert.ok(page3.includes('Rs. 95 lakh'));
  assert.ok(page3.includes('Rs. 50 lakh'));
  assert.ok(page3.includes('Net cover needed'));
});

test('supports optional PAN masking while keeping full PAN as the default', async () => {
  const masked = await buildApplicationPdf(fullApplication, source, { now, maskPan: true });
  const loaded = await PDFDocument.load(masked.bytes);
  const page1 = extractPageText(loaded, 0);

  assert.ok(page1.includes('XXXXXX234F'));
  assert.equal(page1.includes('ABCDE1234F'), false);
});

test('sanitizes Unicode inputs and handles business income and nil insurance covers cleanly', async () => {
  assert.equal(pdfSafeText('₹1,00,000 − “test” — ok 🚀'), 'Rs. 1,00,000 - "test" - ok ');

  const edgeApp: OnboardingData = {
    ...fullApplication,
    name: 'Rohan’s “Plan” — ₹ Test 🚀',
    inc_post: '600000',
    assets: '50000000',
    cover: '10000000',
    src: 'Business',
    nsrc: '',
    dep: 'No',
  };

  const result = await buildApplicationPdf(edgeApp, undefined, { now });
  const loaded = await PDFDocument.load(result.bytes);
  assert.equal(loaded.getPageCount(), 3);

  const page3 = extractPageText(loaded, 2);
  assert.ok(page3.includes('Business'));
  assert.ok(page3.includes('Nil'));
  assert.ok(page3.includes('Not needed while take-home income is below Rs. 7.5 lakh.'));
});

test('throws when the 15-question risk profile is incomplete', async () => {
  const incomplete: OnboardingData = { ...fullApplication, q14: undefined };
  await assert.rejects(
    buildApplicationPdf(incomplete, source, { now }),
    /completed 15-question risk profile is required/i,
  );
});
