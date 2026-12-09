'use client';

import { useEffect, useRef } from 'react';
import { captureVisitSource, trackEvent } from '@/lib/tracking';

export function HomeClientEffects() {
  const tracked = useRef(false);

  useEffect(() => {
    if (!tracked.current) {
      tracked.current = true;
      trackEvent('visit', captureVisitSource());
    }

    function redirectLegacyApply() {
      if (window.location.hash === '#apply') {
        window.location.replace('/apply' + window.location.search);
      }
    }

    redirectLegacyApply();
    window.addEventListener('hashchange', redirectLegacyApply);
    return () => window.removeEventListener('hashchange', redirectLegacyApply);
  }, []);

  return null;
}
