'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { analyticsProvider } from './analyticsProvider';

export function AnalyticsBridge() {
  const pathname = usePathname();

  useEffect(() => {
    if (!analyticsProvider.enabled) return;
    analyticsProvider.init();
  }, []);

  useEffect(() => {
    if (!analyticsProvider.enabled) return;
    analyticsProvider.trackPageview(pathname);
  }, [pathname]);

  return null;
}
