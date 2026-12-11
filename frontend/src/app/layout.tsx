import type { Metadata, Viewport } from 'next';
import { Cormorant_Garamond, DM_Sans } from 'next/font/google';
import type { ReactNode } from 'react';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { UtilityBar } from '@/components/layout/UtilityBar';
import { DisplaySettingsProvider } from '@/context/DisplaySettingsContext';
import { PlanApplicationProvider } from '@/context/PlanApplicationContext';
import { ToastProvider } from '@/context/ToastContext';
import { CHROME } from '@/data/landing';
import { STORAGE_KEYS } from '@/lib/tracking';

import './globals.css';

const headingFont = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-hd',
});

const interfaceFont = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '700'],
  variable: '--font-ui',
});

const displaySettingsScript = `(() => {
  try {
    const saved = JSON.parse(localStorage.getItem(${JSON.stringify(STORAGE_KEYS.display)}) || '{}') || {};
    const root = document.documentElement;
    const size = String(saved.fs);
    root.dataset.fs = size === '1' || size === '2' ? size : '0';
    if (saved.theme === 'light' || saved.theme === 'dark') root.dataset.theme = saved.theme;
  } catch {}
})();`;

export const metadata: Metadata = {
  title: 'Make My Plan (MMP) | Financial planning by Artha Advisory, SEBI registered investment adviser',
  description:
    'Make My Plan is a low-cost, one-time financial plan from Artha Advisory, a SEBI registered investment adviser (Reg. No. INA000022251). Get your insurance, emergency fund and model portfolio recommendations in one report.',
  openGraph: {
    title: 'Make My Plan (MMP) | A product of Artha Advisory',
    description:
      'A low-cost, one-time financial plan for people starting their financial journey. SEBI registered investment adviser, no commissions.',
    type: 'website',
  },
};

export const viewport: Viewport = {
  themeColor: '#10231C',
  viewportFit: 'cover',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-IN" className={`${headingFont.variable} ${interfaceFont.variable}`} data-fs="0" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: displaySettingsScript }} />
      </head>
      <body>
        <svg aria-hidden="true" focusable="false" width="0" height="0" style={{ position: 'absolute' }}>
          <filter id="brand-logo-on-dark" colorInterpolationFilters="sRGB">
            <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -2 0 0 1 0" result="darkLettering" />
            <feFlood floodColor="#EEF2EC" result="lightInk" />
            <feComposite in="lightInk" in2="darkLettering" operator="in" result="lightLettering" />
            <feComposite in="lightLettering" in2="SourceGraphic" operator="atop" />
          </filter>
        </svg>
        <DisplaySettingsProvider>
          <PlanApplicationProvider>
            <ToastProvider>
              <a className="skip" href="#main">{CHROME.skipLabel}</a>
              <UtilityBar />
              <Header />
              <main id="main" tabIndex={-1}>{children}</main>
              <Footer />
            </ToastProvider>
          </PlanApplicationProvider>
        </DisplaySettingsProvider>
      </body>
    </html>
  );
}
