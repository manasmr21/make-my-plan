import assert from 'node:assert/strict';
import { test } from 'node:test';

import { Q, SAMPLE } from '../../data/policy.ts';
import { band, calculateAdvice, efMonths, feeBreakup, healthBand, healthCover, hlv, paCover, riskScore } from '../advice.ts';
import { inr, inr2, inrShort, pct } from '../formatters.ts';

test('calculates the expected advice for Rahul’s sample', () => {
  const advice = calculateAdvice(SAMPLE);

  assert.equal(advice.score, 78);
  assert.equal(advice.cat?.name, 'Moderately aggressive');
  assert.deepEqual(advice.cat?.p, ['B', 'E', 'H']);
  assert.equal(advice.ef.months, 7);
  assert.equal(advice.outflow, 40000);
  assert.equal(advice.fund, 280000);
  assert.equal(advice.hb, 1);
  assert.equal(advice.hcover, 1500000);
  assert.equal(advice.pa, 5000000);
  assert.equal(advice.netWorth, -50000);
  assert.equal(Math.round(advice.hlv), 6454248);
  assert.equal(Math.round(advice.need), 9004248);
  assert.equal(advice.termCover, 9500000);
});

test('scores all 15 answers and handles both numeric and stored string values', () => {
  assert.equal(riskScore(Array(15).fill(1)), 30);
  assert.equal(riskScore(Array(15).fill('3')), 90);
  assert.equal(riskScore(Q.map(([, options]) => options.length)), 120);
  assert.equal(riskScore(Array(14).fill(1)), null);
  assert.equal(riskScore([...Array(14).fill(1), '']), null);
  assert.equal(riskScore([...Array(14).fill(1), 5]), null);
});

test('uses inclusive bounds for the four risk bands', () => {
  const expected = [
    [30, 'Conservative'], [50, 'Conservative'], [51, 'Moderate'], [70, 'Moderate'],
    [71, 'Moderately aggressive'], [95, 'Moderately aggressive'], [96, 'Very aggressive'], [120, 'Very aggressive'],
  ] as const;
  for (const [score, name] of expected) assert.equal(band(score)?.name, name);
  for (const score of [null, 29, 121]) assert.equal(band(score), null);
});

test('uses the income and metro boundaries from the insurance policy', () => {
  assert.equal(healthBand(500000), 0);
  assert.equal(healthBand(500001), 1);
  assert.equal(healthBand(1500000), 1);
  assert.equal(healthBand(1500001), 2);
  assert.equal(healthCover(1500000, false), 1000000);
  assert.equal(healthCover(1500000, true), 1500000);
  assert.equal(healthCover(1500001, false), 1500000);
  assert.equal(healthCover(1500001, true), 2500000);
  assert.equal(paCover(749999), 0);
  assert.equal(paCover(750000), 5000000);
  assert.equal(paCover(1500000), 5000000);
  assert.equal(paCover(1500001), 10000000);
});

test('adds the starting month, dependents, industry and income-source months', () => {
  const base = { dep: 'Yes', ind: 'Growing/Many Jobs' } as const;
  assert.equal(efMonths({ ...base, src: 'Business', nsrc: '1' }).months, 9);
  assert.equal(efMonths({ ...base, src: 'Salary', nsrc: '1' }).months, 7);
  assert.equal(efMonths({ ...base, src: 'Salary', nsrc: '2' }).months, 5);
  assert.equal(efMonths({ ...base, src: 'Salary', nsrc: '3' }).months, 4);
  assert.equal(efMonths({ dep: 'No', ind: 'Dying/Few Jobs', nsrc: '3' }).months, 4);
  assert.equal(efMonths({ dep: 'No', ind: 'Dying/Many Jobs', nsrc: '3' }).months, 2);
  assert.equal(efMonths({ dep: 'No', ind: 'Growing/Few Jobs', nsrc: '3' }).months, 2);
  assert.deepEqual(efMonths({ ...base, src: 'Business' }).parts.map(({ m }) => m), [1, 3, 0, 5]);
});

test('zero expenses or no years to retirement produce zero HLV', () => {
  assert.equal(hlv(0, 30, 65), 0);
  assert.equal(hlv(40000, 65, 65), 0);
  assert.equal(hlv(40000, 65, 60), 0);
  assert.equal(calculateAdvice({ ...SAMPLE, cover: '10000000' }).termCover, 0);
  assert.equal(calculateAdvice({ ...SAMPLE, mexp: '-2000' }).hlv, 0);
});

test('formats Indian rupees and percentages using the original conventions', () => {
  assert.equal(inr(280000), '₹2,80,000');
  assert.equal(inr(-280000), '−₹2,80,000');
  assert.equal(inr2(1999), '₹1,999.00');
  assert.equal(inr2(359.82), '₹359.82');
  assert.equal(inrShort(99999), '₹99,999');
  assert.equal(inrShort(280000), '₹2.8 lakh');
  assert.equal(inrShort(-125000), '−₹1.25 lakh');
  assert.equal(inrShort(10000000), '₹1 crore');
  assert.equal(pct(0.07), '7');
});

test('calculates GST and rounds payment charges and the total to paise', () => {
  assert.deepEqual(feeBreakup(), { fee: 1499, tax: 269.82, gw: 0, total: 1768.82 });
  assert.deepEqual(
    feeBreakup({ fee: 1999, gstPct: 18, gatewayPct: 2.5 }),
    { fee: 1999, tax: 359.82, gw: 58.97, total: 2417.79 },
  );
});
