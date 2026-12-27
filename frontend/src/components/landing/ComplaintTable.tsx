import { CFG } from '@/config/site';
import { LANDING } from '@/data/landing';
import { complaintFigures } from '@/lib/complaints';
import type { SiteConfig } from '@/types/mmp';
import { DataTable } from '../ui/DataTable';
import styles from './DisclosuresSection.module.css';

const copy = LANDING.disclosures.complaints;
const columns = copy.headings.map((label, index) => ({ label, numeric: index >= 2 }));

export function ComplaintTable({ complaints = CFG.complaints }: { complaints?: SiteConfig['complaints'] }) {
  const { month, rows, impersonation } = complaints;
  const { sources, totals } = complaintFigures(rows, copy.sources.length);
  const bySource = copy.sources.map((source, index) => ({
    id: source,
    cells: [index + 1, source, ...sources[index]],
  }));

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
      {!rows?.length && <p className="note">{copy.pendingNote}</p>}
      <p className="note">{copy.footnote}</p>
      {impersonation && <p className="note">{copy.impersonationPrefix}{impersonation}</p>}
    </>
  );
}
