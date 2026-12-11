import Link from 'next/link';
import { CHROME } from '@/data/landing';
import { BrandLogo } from '../ui/BrandLogo';
import styles from './BrandLockup.module.css';

export function BrandLockup({ className, label }: { className?: string; label: string }) {
  return (
    <Link href="/" aria-label={label} className={[styles.brand, className].filter(Boolean).join(' ')}>
      <BrandLogo width={150} />
      <small>{CHROME.brand.subtitle}</small>
    </Link>
  );
}
