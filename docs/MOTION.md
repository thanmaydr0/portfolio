# Motion Engine & Choreography Guide

## 1. Core Tokens (`src/lib/motion.ts`)
All UI and scroll animations share standardized constants:
- `MOTION_DURATIONS`: `instant` (0.08s), `fast` (0.16s), `normal` (0.28s), `slow` (0.48s), `cinematic` (0.85s)
- `MOTION_EASINGS`: `snap`, `hud`, `exit`, `linear`
- `MOTION_SPRINGS`: `snappy`, `hud`, `magnetic`, `gentle`

## 2. Single-Loop Smooth Scroll (`SmoothScrollProvider.tsx`)
- **Lenis** runs with `autoRaf: false` driven by `gsap.ticker`.
- `lenis.on('scroll')` updates `ScrollTrigger.update()` and `useScrollStore` (`scrollY`, `progress`, `velocity`, `direction`).
- Anchor clicks (`#section` / `/#section`) route through `lenis.scrollTo(..., { offset: -72 })`.
- Under `prefers-reduced-motion: reduce`, Lenis is **not instantiated**; native scroll events drive `useScrollStore` and anchors jump directly.

## 3. Performance Tiers (`src/features/perf/`)
- `detectHardwareTier()` inspects `hardwareConcurrency`, `deviceMemory`, `saveData`, `prefers-reduced-motion`, and WebGL `UNMASKED_RENDERER_WEBGL` (releasing the probe context immediately).
- `PerformanceManager` samples live FPS while the tab is visible and downgrades one tier after **3 consecutive low-FPS 1s samples** with a **10s hysteresis cooldown** (`ULTRA -> HIGH -> LOW`) so tiers never oscillate.
- Header FX switch persists user overrides (`ULTRA | HIGH | LOW | OFF`) in `localStorage`.

## 4. Choreography Primitives (`src/components/motion/` & `src/hooks/useReveal.ts`)
- **`useReveal(ref, { once, threshold, rootMargin })`**: IntersectionObserver hook returning `{ isRevealed, reducedMotion }`.
- **`<Reveal direction="up|down|left|right|fade" delay distance once>`**: GPU-only `transform` + `opacity` reveal; degrades to a quick opacity fade under reduced motion.
- **`<StaggerGroup>` + `<StaggerItem>`**: Coordinated staggered entrance for card/skill grids.
- **`<ParallaxLayer offsetY>`**: ScrollTrigger scrubbed `translateY` layer inside `gsap.context()` (auto-reverted on unmount; disabled when `reducedMotion` or `FX:OFF`).
- **`<PinnedScene scrollSpan>`**: Desktop (`>= 768px`) pinned scroll progress provider passing `0..1` progress to children; stacks cleanly on mobile and reduced motion.

## 5. Global Overlays
- **`BootSequence`**: Client-only BIOS log overlay using real `profile.json` + project counts, remembered per session via `sessionStorage`, skippable from `t=0` via tap or any key, zero SSR layout shift.
- **`RouteTransition` + `app/template.tsx`**: Glitch/data-stream shutter wipe + Motion page transition (pure fade in reduced motion).
- **`CustomCursor` + `ClickPulse`**: Fine-pointer (`hover: hover` + `pointer: fine`) custom cursor that restores native text cursor inside inputs/textareas and disables completely on touch/reduced-motion/OFF.
- **`ViewportHud`**: Fixed telemetry bar showing active section, scroll %, decorative coordinates, clock, FX tier, and dev-only FPS; collapses on `< lg` screens to avoid overlapping content.
