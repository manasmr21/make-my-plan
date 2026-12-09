'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import { usePlanApplication } from '@/context/PlanApplicationContext';
import { CHROME } from '@/data/landing';
import { Button } from '../ui/Button';
import { BrandLockup } from './BrandLockup';
import styles from './Header.module.css';

function subscribeToScroll(notify: () => void) {
  window.addEventListener('scroll', notify, { passive: true });
  return () => window.removeEventListener('scroll', notify);
}

export function Header() {
  const pathname = usePathname();
  const { n, submission } = usePlanApplication();
  const [open, setOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('');
  const scrolled = useSyncExternalStore(subscribeToScroll, () => window.scrollY > 8, () => false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const navId = useId();
  const ctaLabel = submission ? 'View application' : n > 0 ? 'Continue my plan' : CHROME.headerCta.label;

  useEffect(() => {
    if (!open) return;
    const desktop = matchMedia('(min-width: 1121px)');

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      setOpen(false);
      menuButton.current?.focus();
    }

    function closeOnDesktop(event: MediaQueryListEvent) {
      if (event.matches) setOpen(false);
    }

    document.addEventListener('keydown', closeOnEscape);
    desktop.addEventListener('change', closeOnDesktop);
    return () => {
      document.removeEventListener('keydown', closeOnEscape);
      desktop.removeEventListener('change', closeOnDesktop);
    };
  }, [open]);

  useEffect(() => {
    if (pathname !== '/' || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.findLast((entry) => entry.isIntersecting);
      if (visible) setActiveSection('#' + visible.target.id);
    }, { rootMargin: '-45% 0px -50% 0px' });

    for (const { href } of CHROME.navLinks) {
      const section = document.getElementById(href.slice(1));
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [pathname]);

  return (
    <header className={[styles.hdr, scrolled && styles.scrolled].filter(Boolean).join(' ')}>
      <div className={`wrap ${styles.nav}`}>
        <BrandLockup
          className={styles.brand}
          label="Make My Plan, a product of Artha Advisory. Go to the home page"
        />
        <nav aria-label={CHROME.navLabel}>
          <button
            ref={menuButton}
            className={styles.menu}
            type="button"
            aria-expanded={open}
            aria-controls={navId}
            onClick={() => setOpen(!open)}
          >
            <i aria-hidden="true" />{CHROME.menuLabel}
          </button>
          <ul id={navId} className={[styles.navlist, open && styles.open].filter(Boolean).join(' ')}>
            {CHROME.navLinks.map(({ href, label }) => {
              const active = pathname === '/' && activeSection === href;
              return (
                <li key={href}>
                  <Link
                    href={'/' + href}
                    className={active ? styles.active : undefined}
                    aria-current={active ? 'location' : undefined}
                    onClick={() => setOpen(false)}
                  >
                    {label}
                  </Link>
                </li>
              );
            })}
            <li className={styles.mobileCta}>
              <Button href={CHROME.menuCta.href} trackPlacement={CHROME.menuCta.trackPlacement} onClick={() => setOpen(false)}>
                {ctaLabel}
              </Button>
            </li>
          </ul>
        </nav>
        <Button className={styles.cta} href={CHROME.headerCta.href} trackPlacement={CHROME.headerCta.trackPlacement}>
          {ctaLabel}
        </Button>
      </div>
    </header>
  );
}
