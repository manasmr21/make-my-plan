import type { ComplaintCell, ComplaintRow } from '../types/mmp.ts';

function display(value: ComplaintCell | undefined) {
  return value == null || String(value).trim() === '' ? '—' : value;
}

export function complaintFigures(rows: ComplaintRow[] | null, sourceCount: number) {
  const columns = [0, 1, 2, 3, 4, 5] as const;
  const sources = Array.from({ length: sourceCount }, (_, index) =>
    columns.map(column => display(rows?.[index]?.[column]))
  );
  const totals = columns.map(column => {
    // The existing reporting format stores the overall average in the first row.
    if (column === 5) return display(rows?.[0]?.[column]);
    let total = 0;
    for (const source of sources) {
      const value = source[column];
      if (value === '—' || !Number.isFinite(Number(value))) return '—';
      total += Number(value);
    }
    return total;
  });
  return { sources, totals };
}
