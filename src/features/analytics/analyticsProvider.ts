export type AnalyticsProviderName = 'none' | 'plausible' | 'umami';

export interface AnalyticsProvider {
  readonly name: AnalyticsProviderName;
  readonly enabled: boolean;
  init: () => void;
  trackPageview: (pathname: string) => void;
  trackEvent: (name: string, props?: Record<string, string | number | boolean>) => void;
}

class NoopAnalyticsProvider implements AnalyticsProvider {
  public readonly name = 'none' as const;
  public readonly enabled = false;
  public init(): void {}
  public trackPageview(): void {}
  public trackEvent(): void {}
}

class PlausibleAnalyticsProvider implements AnalyticsProvider {
  public readonly name = 'plausible' as const;
  public readonly enabled: boolean;
  private readonly domain: string;

  constructor(domain: string) {
    this.domain = domain;
    this.enabled = domain.trim().length > 0;
  }

  public init(): void {
    if (!this.enabled || typeof document === 'undefined') return;
    if (document.querySelector('script[data-analytics="plausible"]')) return;
    const script = document.createElement('script');
    script.defer = true;
    script.dataset.domain = this.domain;
    script.dataset.analytics = 'plausible';
    script.src = 'https://plausible.io/js/script.js';
    document.head.appendChild(script);
  }

  public trackPageview(): void {
    // Plausible script auto-tracks history navigation when mounted.
  }

  public trackEvent(name: string, props?: Record<string, string | number | boolean>): void {
    if (!this.enabled || typeof window === 'undefined') return;
    const win = window as unknown as {
      plausible?: (n: string, opts?: { props?: Record<string, string | number | boolean> }) => void;
    };
    win.plausible?.(name, props ? { props } : undefined);
  }
}

class UmamiAnalyticsProvider implements AnalyticsProvider {
  public readonly name = 'umami' as const;
  public readonly enabled: boolean;
  private readonly websiteId: string;
  private readonly scriptUrl: string;

  constructor(websiteId: string, scriptUrl: string) {
    this.websiteId = websiteId;
    this.scriptUrl = scriptUrl;
    this.enabled = websiteId.trim().length > 0 && scriptUrl.trim().length > 0;
  }

  public init(): void {
    if (!this.enabled || typeof document === 'undefined') return;
    if (document.querySelector('script[data-analytics="umami"]')) return;
    const script = document.createElement('script');
    script.defer = true;
    script.src = this.scriptUrl;
    script.dataset.websiteId = this.websiteId;
    script.dataset.analytics = 'umami';
    document.head.appendChild(script);
  }

  public trackPageview(): void {
    // Umami handles SPA pageviews automatically when active.
  }

  public trackEvent(name: string, props?: Record<string, string | number | boolean>): void {
    if (!this.enabled || typeof window === 'undefined') return;
    const win = window as unknown as {
      umami?: { track: (n: string, data?: Record<string, string | number | boolean>) => void };
    };
    win.umami?.track(name, props);
  }
}

export function createAnalyticsProvider(
  env: Record<string, string | undefined> = process.env,
): AnalyticsProvider {
  const mode = (env.NEXT_PUBLIC_ANALYTICS_PROVIDER ?? 'none').toLowerCase();
  if (mode === 'plausible' && env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN) {
    return new PlausibleAnalyticsProvider(env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN);
  }
  if (
    mode === 'umami' &&
    env.NEXT_PUBLIC_UMAMI_WEBSITE_ID &&
    env.NEXT_PUBLIC_UMAMI_SRC
  ) {
    return new UmamiAnalyticsProvider(
      env.NEXT_PUBLIC_UMAMI_WEBSITE_ID,
      env.NEXT_PUBLIC_UMAMI_SRC,
    );
  }
  return new NoopAnalyticsProvider();
}

export const analyticsProvider = createAnalyticsProvider();
