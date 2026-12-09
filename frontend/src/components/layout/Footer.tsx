import Link from 'next/link';
import { FOOTER } from '@/data/landing';
import { Button } from '../ui/Button';
import { BrandLockup } from './BrandLockup';
import styles from './Footer.module.css';

interface FooterLink {
  label: string;
  href: string;
  newTab?: boolean;
}

function FooterLinks({ links }: { links: readonly FooterLink[] }) {
  return links.map(({ label, href, newTab }) => (
    <li key={label}>
      {href.startsWith('#') ? (
        <Link href={'/' + href}>{label}</Link>
      ) : (
        <a href={href} target={newTab ? '_blank' : undefined} rel={href.startsWith('https:') ? 'noopener' : undefined}>
          {label}
        </a>
      )}
    </li>
  ));
}

export function Footer() {
  return (
    <footer id="contact" className={styles.foot}>
      <div className="wrap">
        <div className={styles.grid}>
          <div className={styles.intro}>
            <BrandLockup className={styles.brandLink} label="Make My Plan, home" />
            <p>{FOOTER.intro}</p>
            <p className={styles.cta}>
              <Button variant="gold" href={FOOTER.cta.href} trackPlacement={FOOTER.cta.trackPlacement}>
                {FOOTER.cta.label}
              </Button>
            </p>
          </div>
          <div>
            <h2 className={styles.heading}>{FOOTER.contactHeading}</h2>
            <ul>
              <FooterLinks links={FOOTER.contactLinks} />
              <li>{FOOTER.officeHours}</li>
              <li>{FOOTER.address}</li>
            </ul>
          </div>
          <div>
            <h2 className={styles.heading}>{FOOTER.exploreHeading}</h2>
            <ul><FooterLinks links={FOOTER.exploreLinks} /></ul>
          </div>
          <div>
            <h2 className={styles.heading}>{FOOTER.regulatoryHeading}</h2>
            <ul><FooterLinks links={FOOTER.regulatoryLinks} /></ul>
          </div>
        </div>
        <div className={styles.legal}>
          <p className={styles.warn}>{FOOTER.warning}</p>
          <p>{FOOTER.disclosure}</p>
          <p dangerouslySetInnerHTML={{ __html: FOOTER.accessibilityHtml }} />
          <p>© {new Date().getFullYear()} {FOOTER.copyright}</p>
        </div>
      </div>
    </footer>
  );
}
