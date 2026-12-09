import Link from 'next/link';
import { CHROME } from '@/data/landing';
import { BrandMark } from '../ui/BrandMark';
import styles from './BrandLockup.module.css';

export function BrandLockup({ className, label }: { className?: string; label: string }) {
  return (
    <Link href="/" aria-label={label} className={[styles.brand, className].filter(Boolean).join(' ')}>
      <BrandMark size={42} />
      <span className={styles.text}>
        <b>{CHROME.brand.name}<i>{CHROME.brand.tag}</i></b>
        <small>{CHROME.brand.subtitle}</small>
      </span>
    </Link>
  );
}
