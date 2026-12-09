import type { ReactNode } from 'react';
import styles from './DataTable.module.css';

interface Column {
  label: ReactNode;
  numeric?: boolean;
  cellClassName?: string;
}

interface Row {
  id: string;
  cells: readonly ReactNode[];
}

interface DataTableProps {
  id?: string;
  caption: string;
  visuallyHideCaption?: boolean;
  columns: readonly Column[];
  rows: readonly Row[];
  activeRowId?: string;
  compact?: boolean;
  className?: string;
}

export function DataTable({ id, caption, visuallyHideCaption, columns, rows, activeRowId, compact, className }: DataTableProps) {
  return (
    <div className={[styles.wrap, className].filter(Boolean).join(' ')}>
      <table id={id} className={[styles.table, compact && styles.compact].filter(Boolean).join(' ')}>
        <caption className={visuallyHideCaption ? 'sr' : undefined}>{caption}</caption>
        <thead>
          <tr>{columns.map(({ label, numeric }, index) => (
            <th key={index} scope="col" className={numeric ? styles.numeric : undefined}>{label}</th>
          ))}</tr>
        </thead>
        <tbody>
          {rows.map(({ id, cells }) => (
            <tr key={id} className={id === activeRowId ? styles.active : undefined}>
              {cells.map((cell, index) => (
                <td
                  key={index}
                  className={[columns[index]?.numeric && styles.numeric, columns[index]?.cellClassName].filter(Boolean).join(' ')}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
