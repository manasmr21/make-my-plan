import { CFG } from '@/config/site';
import { LANDING } from '@/data/landing';
import type { ComplaintCell, SiteConfig } from '@/types/mmp';
import { DataTable } from '../ui/DataTable';
import styles from './DisclosuresSection.module.css';

const copy = LANDING.disclosures.complaints;
const columns = copy.headings.map((label, index) => ({ label, numeric: index >= 2 }));
const measures = [0, 1, 2, 3, 4, 5] as const;

function formatCell(value: ComplaintCell | undefined) {
  return value == null || value === '' ? '—' : value;
}

export function ComplaintTable({ complaints = CFG.complaints }: { complaints?: SiteConfig['complaints'] }) {
  const { month, rows, impersonation } = complaints;
  const published = rows?.length ? rows : null;
  const bySource = copy.sources.map((source, index) => ({
    id: source,
    cells: [index + 1, source, ...measures.map((column) => formatCell(published?.[index]?.[column]))],
  }));

  const totals = measures.map((column) => {
    if (!published) return '—';
    // The legacy format places the overall average resolution time in the first row.
    if (column === 5) return formatCell(published[0][column]);
    return published.reduce((sum, row) => sum + (Number(row[column]) || 0), 0);
  });

  return (
    <>
      <DataTable
        id="cmpTbl"
        className={styles.table}
        caption={copy.captionPrefix + (month || '—')}
        columns={columns}
        rows={[
          ...bySource,
          { id: 'total', cells: ['', <b key="total">{copy.totalLabel}</b>, ...totals.map((total, index) => <b key={index}>{total}</b>)] },
        ]}
      />
      {!published && <p className="note">{copy.pendingNote}</p>}
      <p className="note">{copy.footnote}</p>
      {impersonation && <p className="note">{copy.impersonationPrefix}{impersonation}</p>}
    </>
  );
}
