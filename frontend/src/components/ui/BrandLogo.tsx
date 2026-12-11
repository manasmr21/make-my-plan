import Image from 'next/image';
import logo from '@/assets/make-my-plan-logo-transparent.png';
import styles from './BrandLogo.module.css';

export function BrandLogo({ width, alt = '' }: { width: number; alt?: string }) {
  return (
    <Image
      src={logo}
      alt={alt}
      width={width}
      height={Math.round(width * logo.height / logo.width)}
      className={styles.logo}
    />
  );
}
