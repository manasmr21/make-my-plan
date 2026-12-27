import assert from 'node:assert/strict';
import { test } from 'node:test';
import { complaintFigures } from '../complaints.ts';

test('unpublished complaint figures show dashes for every source and total', () => {
  for (const rows of [null, []]) {
    const { sources, totals } = complaintFigures(rows, 3);
    assert.equal(sources.length, 3);
    for (const row of [...sources, totals]) assert.deepEqual(row, Array(6).fill('—'));
  }
});

test('reported zeros remain visible in source rows and totals', () => {
  const { sources, totals } = complaintFigures([
    [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0],
  ], 3);
  for (const row of [...sources, totals]) assert.deepEqual(row, Array(6).fill(0));
});

test('complaint counts add across sources and keep the reported overall average', () => {
  const { totals } = complaintFigures([
    [1, 4, 3, 2, 1, 2.5], [0, '2', 2, 0, 0, 1], [0, 1, 0, 1, 0, null],
  ], 3);
  assert.deepEqual(totals, [1, 7, 5, 3, 1, 2.5]);
});

test('missing sources or individual figures never count as zero', () => {
  const { sources, totals } = complaintFigures([
    [0, 1, 1, 0, 0, null], [0, null, '', 0, ' ', 0], [0, 0, 0, 0, 0, 0],
  ], 3);
  assert.deepEqual(sources[1], [0, '—', '—', 0, '—', 0]);
  assert.deepEqual(totals, [0, '—', '—', 0, '—', '—']);
  assert.deepEqual(complaintFigures([[0, 1, 1, 0, 0, 1]], 3).totals, ['—', '—', '—', '—', '—', 1]);
});
