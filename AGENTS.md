# AGENTS.md — MASTER BRIEF

## VISION

A unique, modern, highly interactive cyberpunk portfolio. It should feel like a game HUD crossed with a hacked terminal into my brain. Not a template. Every major section has its own signature interaction. Animation is heavy but choreographed and intentional, never random noise. The site must still work beautifully on a mid-range phone.

## DESIGN LANGUAGE

*(The survey in phase 1 may override palette, fonts and tone.)*

- Near-black background (`#05060a`), neon accents via CSS variables. Default palette `"NEON-DUSK"`: cyan `#00f0ff`, magenta `#ff2bd6`, acid yellow `#f5ff00`, violet `#7a5cff`.
- Motifs: chamfered (`clip-path`) panels, HUD corner brackets, scanlines, CRT noise, chromatic aberration, glitch text, perspective grid floors, rain, holographic gradients, data readouts, monospace micro-copy (`SYS//`, hex codes, coordinates).
- Restraint is part of the style: one dominant neon per section, glow reserved for focal elements, huge confident typography, generous negative space. If everything glows, nothing does.
- Cyberpunk section names must always be paired with a plain-language subtitle (for example `"03 // MISSION DATABASE"` with `"Projects"`) so recruiters never get lost.

## STACK

- Next.js (latest stable, App Router) + TypeScript (strict) + Tailwind CSS.
- Motion (Framer Motion) for UI and layout animation; GSAP + ScrollTrigger for scroll choreography; Lenis for smooth scroll.
- Three.js via `@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing` for 3D.
- Zustand (global UI state), Zod (content schemas), MDX (case studies), Vitest + Playwright (tests), ESLint + Prettier.
- Fonts via `next/font`, self-hosted (display: Orbitron, Rajdhani or Chakra Petch; mono: JetBrains Mono or Share Tech Mono; final choice after survey).
- **BEFORE using any library API, check the installed version's types or the official docs.** Do not rely on memory. Verify peer-dependency compatibility between React, R3F, drei and postprocessing before installing.
- **OS is WINDOWS.** All scripts must be cross-platform Node/TypeScript (use `tsx`, `path.join`, no bash-only syntax).

## ARCHITECTURE

```text
src/app                      routes (/, /projects, /projects/[slug], /resume, /terminal, /credits, not-found)
src/components/{ui,hud,fx,three,sections}
src/features/{boot,terminal,palette,projects,skills,timeline,contact,theme,sound,perf}
src/lib  src/hooks  src/styles  src/content (typed loaders)
content/ (profile.json, projects/*.mdx, semesters/*.json, achievements.json)   <- ALL personal data lives here
public/media
scripts/ (ingestion and content scripts)
tests/  docs/
```

- No personal text hard-coded in components. Adding a project must mean adding data/MDX only.
- Keep the site static-export friendly (no server runtime required). Any third-party service (contact form, analytics) sits behind a provider interface that reads env vars; ship `.env.example`. If something truly needs a server, isolate it and tell the user.

## QUALITY BAR (targets, not excuses)

- **PERFORMANCE TIERS:** `ULTRA` / `HIGH` / `LOW` / `OFF`. Auto-detect (hardware hints, `saveData`, reduced motion) plus a live FPS monitor that downgrades effects in steps (postprocessing, then particle count, then 3D to 2D fallback). User-facing FX toggle, persisted. Lazy-load Three/R3F via dynamic import after first paint. Targets: Lighthouse mobile Performance 85+, desktop 95+, Accessibility 95+, CLS < 0.1.
- **ACCESSIBILITY:** honour `prefers-reduced-motion` with real alternatives (static or fade), not just "off". Full keyboard navigation, visible neon focus ring, skip link, semantic landmarks, WCAG AA text contrast in EVERY theme. No flashing faster than 3 times per second anywhere (glitch effects must never strobe). Decorative canvases are `aria-hidden`.
- **RESPONSIVE:** mobile-first, 360px to 4K ultrawide. Every hover/cursor effect has a touch alternative. Use `dvh` instead of `vh`.
- **CODE:** strict TS, no `any`, components under ~300 lines (split them), comments on non-obvious logic, no dead code, no lorem ipsum. Clean up every listener, RAF loop and GPU resource (dispose geometries/materials/textures). Pause offscreen and hidden-tab animations. Animate `transform`/`opacity` only; avoid layout thrash.

## HONESTY AND PRIVACY RULES (non-negotiable)

- **NEVER invent facts about the user** (projects, metrics, employers, awards, skills, quotes). If information is missing, ask the user, or insert a visible `TODO(user)` placeholder and log it in `docs/TODO.md`.
- Folders `C:/3rdsem`, `C:/4thsem`, `C:/5thsem` are **READ-ONLY**. Never modify, move, delete, or run code inside them.
- Never read, print, log or commit: `.env` files, API keys, tokens, credentials, private keys, SSH/browser data, identity documents, marksheets, financial documents. Skip `node_modules`, `.git` internals (except reading the remote URL from `.git/config`), virtual envs, build output, and binaries over 5 MB.
- Never copy source code or assignment solutions from those folders into this repo. Only metadata and screenshots the user explicitly approves.
- Anything that looks like client work or NDA material: ask the user before including it in any form.
- Third-party assets must be free-licensed and recorded in `docs/CREDITS.md`. Prefer procedural/generated visuals.

## WORKFLOW RULES

- Plan first on big phases. Make routine decisions yourself; ask the user only when blocked on information only they have.
- Verify visually: after UI work, run the dev server, use the browser tool if available, take screenshots at 390px, 768px and 1440px, check the console for errors, and fix what you see.
- Prefer composition and reusable primitives over copy-paste.

## PHASE END PROTOCOL (every phase ends with this)

1. Run lint, typecheck and build. All must pass.
2. Update `docs/PROGRESS.md` and `docs/TODO.md`.
3. Commit with a conventional message (`feat(scope): ...`).
4. Reply with a summary of at most 15 lines: what was built, what to review manually, known issues.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
