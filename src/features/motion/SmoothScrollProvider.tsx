'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionConfig } from 'framer-motion';
import type { Profile } from '@/content/schemas';
import { usePerformanceTier } from '@/features/perf/useFxTier';
import { useScrollStore, type ActiveSectionMeta } from './scrollStore';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const ROUTE_LABELS: Record<string, ActiveSectionMeta> = {
  '/': { id: 'hero', index: '00', codename: 'BOOT_SEQ', subtitle: 'Home' },
  '/projects': { id: 'projects', index: '03', codename: 'MISSION_DATABASE', subtitle: 'Projects' },
  '/resume': { id: 'resume', index: '07', codename: 'DOSSIER', subtitle: 'Resume' },
  '/terminal': { id: 'terminal', index: '>_', codename: 'ROOT_SHELL', subtitle: 'Terminal' },
  '/credits': { id: 'credits', index: '99', codename: 'SYS_CREDITS', subtitle: 'Credits' },
  '/dev/kitchen-sink': {
    id: 'kitchen-sink',
    index: 'DEV',
    codename: 'KITCHEN_SINK',
    subtitle: 'Design System',
  },
};

export function SmoothScrollProvider({
  children,
  sections,
}: {
  children: ReactNode;
  sections: Profile['sections'];
}) {
  const pathname = usePathname();
  const { reducedMotion } = usePerformanceTier();
  const setScrollMetrics = useScrollStore((s) => s.setScrollMetrics);
  const setActiveSection = useScrollStore((s) => s.setActiveSection);

  const lenisRef = useRef<Lenis | null>(null);
  const isPopNavigationRef = useRef(false);

  // Track browser back/forward navigation so native/scroll restoration isn't clobbered.
  useEffect(() => {
    const onPopState = () => {
      isPopNavigationRef.current = true;
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Single Lenis + GSAP ticker loop (disabled under prefers-reduced-motion).
  useEffect(() => {
    if (reducedMotion) {
      lenisRef.current = null;

      const onNativeScroll = () => {
        const doc = document.documentElement;
        const max = doc.scrollHeight - doc.clientHeight;
        const scrollY = window.scrollY;
        const progress = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
        setScrollMetrics({ scrollY, progress, velocity: 0, direction: 0 });
        ScrollTrigger.update();
      };

      onNativeScroll();
      window.addEventListener('scroll', onNativeScroll, { passive: true });
      return () => window.removeEventListener('scroll', onNativeScroll);
    }

    const lenis = new Lenis({
      autoRaf: false,
      lerp: 0.1,
      smoothWheel: true,
      anchors: false,
      respectReducedMotion: true,
    });
    lenisRef.current = lenis;

    const unsubscribeScroll = lenis.on('scroll', (instance) => {
      setScrollMetrics({
        scrollY: instance.scroll,
        progress: instance.progress,
        velocity: instance.velocity,
        direction: instance.direction,
      });
      ScrollTrigger.update();
    });

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      unsubscribeScroll();
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion, setScrollMetrics]);

  // Anchor navigation handler for in-page #section links and /#section links when on '/'.
  useEffect(() => {
    const onAnchorClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const target = (event.target as HTMLElement | null)?.closest('a');
      if (!target) return;

      const href = target.getAttribute('href');
      if (!href) return;

      let hash = '';
      if (href.startsWith('#')) {
        hash = href;
      } else if (href.startsWith('/#') && pathname === '/') {
        hash = href.slice(1);
      }
      if (!hash || hash.length < 2) return;

      const el = document.getElementById(hash.slice(1));
      if (!el) return;

      event.preventDefault();
      if (lenisRef.current && !reducedMotion) {
        lenisRef.current.scrollTo(el, { offset: -72 });
      } else {
        el.scrollIntoView({ behavior: 'auto' });
      }
      window.history.pushState(null, '', hash);
    };

    document.addEventListener('click', onAnchorClick);
    return () => document.removeEventListener('click', onAnchorClick);
  }, [pathname, reducedMotion]);

  // Route change scroll restoration, hash jumping, ScrollTrigger refresh, and active section observation.
  useEffect(() => {
    const routeDefault = ROUTE_LABELS[pathname] ?? {
      id: pathname.replace(/\W+/g, '-') || 'route',
      index: 'SYS',
      codename: pathname.toUpperCase(),
      subtitle: pathname,
    };
    setActiveSection(routeDefault);

    const hash = window.location.hash;
    const rafId = requestAnimationFrame(() => {
      if (hash && hash.length > 1) {
        const targetEl = document.getElementById(hash.slice(1));
        if (targetEl) {
          if (lenisRef.current && !reducedMotion) {
            lenisRef.current.scrollTo(targetEl, { offset: -72, immediate: true });
          } else {
            targetEl.scrollIntoView({ behavior: 'auto' });
          }
        }
      } else if (!isPopNavigationRef.current) {
        if (lenisRef.current && !reducedMotion) {
          lenisRef.current.scrollTo(0, { immediate: true });
        } else {
          window.scrollTo(0, 0);
        }
      }
      isPopNavigationRef.current = false;
      lenisRef.current?.resize();
      ScrollTrigger.refresh();
    });

    const sectionEls = Array.from(document.querySelectorAll<HTMLElement>('section[id]'));
    let observer: IntersectionObserver | null = null;
    if (sectionEls.length > 0) {
      observer = new IntersectionObserver(
        (entries) => {
          const visible = entries
            .filter((e) => e.isIntersecting)
            .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
          if (!visible) return;
          const id = visible.target.getAttribute('id');
          if (!id) return;
          const matched = sections.find((s) => s.id === id);
          if (matched) {
            setActiveSection({
              id: matched.id,
              index: matched.index,
              codename: matched.codename,
              subtitle: matched.subtitle,
            });
          }
        },
        { rootMargin: '-25% 0px -45% 0px', threshold: [0.1, 0.4, 0.7] },
      );
      for (const el of sectionEls) observer.observe(el);
    }

    return () => {
      cancelAnimationFrame(rafId);
      observer?.disconnect();
    };
  }, [pathname, reducedMotion, sections, setActiveSection]);

  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
