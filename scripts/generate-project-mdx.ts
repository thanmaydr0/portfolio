import fs from 'node:fs';
import path from 'node:path';
import type { GeneratedMediaEntry } from './generate-project-media';

interface ProjectContentSpec {
  slug: string;
  title: string;
  codename: string;
  tier: 'FLAGSHIP' | 'SECONDARY' | 'ARCHIVE';
  semester: number;
  dates: { created: string; updated: string };
  tagline: string;
  summary: string;
  domains: string[];
  stack: string[];
  tags: string[];
  role: string;
  status: 'live' | 'shipped' | 'prototype' | 'archived';
  repo: string | null;
  demo: string | null;
  highlights: string[];
  briefing: string;
  architecture: string;
  buildLog: string;
  challenges: string;
  outcome: string;
  nextSteps: string;
}

const PROJECTS: ProjectContentSpec[] = [
  {
    slug: 'soundask',
    title: 'SoundAsk',
    codename: 'MSN-01 // AUDIO_TAP',
    tier: 'FLAGSHIP',
    semester: 5,
    dates: { created: '2026-08-24', updated: '2026-08-24' },
    tagline: 'Chrome extension capturing live tab or system audio for realtime STT and AI Q&A.',
    summary:
      'Solo-built Manifest extension that taps live browser audio, streams 16-bit PCM to ElevenLabs Scribe Realtime v2, queries OpenAI, and reads answers aloud.',
    domains: ['Frontend', 'Browser Extensions', 'AI/ML'],
    stack: ['JavaScript', 'HTML/CSS', 'Chrome Extensions', 'ElevenLabs Scribe v2', 'OpenAI API'],
    tags: ['chrome-extension', 'realtime-audio', 'speech-to-text', 'tts'],
    role: 'Solo Creator',
    status: 'prototype',
    repo: 'https://github.com/thanmaydr0/sound_ask',
    demo: null,
    highlights: [
      'Captures active-tab audio via chrome.tabCapture while keeping playback audible.',
      'Streams 16-bit 16kHz PCM chunks over WebSocket to ElevenLabs Scribe Realtime v2.',
      'Renders a draggable, auto-minimizing floating overlay directly on any webpage.',
    ],
    briefing:
      'SoundAsk started because switching tabs to ask an AI about live lectures, demos, or calls breaks flow. I wired a lightweight Chrome extension that listens directly to the active tab or shared system audio and turns spoken context into instant answers.',
    architecture:
      'A popup launcher and persistent injected overlay manage audio routing through `chrome.tabCapture` and `getDisplayMedia`. Captured audio streams as `pcm_16000` frames to `wss://api.elevenlabs.io/v1/speech-to-text/realtime`, commits the final transcript on stop, sends it to OpenAI chat completions, and optionally triggers ElevenLabs TTS playback.',
    buildLog:
      'Built solo in August 2026 (`sound_ask`). Shipped both a quick popup mode and a full recorder view with persistent overlay drag coordinates stored in `chrome.storage.local`.',
    challenges:
      'The hardest part was keeping realtime audio streaming responsive without muting the active tab or breaking PCM framing during start/stop transitions across Chrome audio pickers.',
    outcome:
      'Working client-side prototype validated locally. TODO(user): Add Chrome Web Store or hosted demo link and real latency measurements once finalized.',
    nextSteps:
      'Move ElevenLabs single-use token minting and OpenAI proxying behind a lightweight backend relay so personal keys are never stored in browser storage.',
  },
  {
    slug: 'japanese-flashcards',
    title: 'Japy — Japanese Flashcards',
    codename: 'MSN-02 // KANA_PATH',
    tier: 'FLAGSHIP',
    semester: 5,
    dates: { created: '2026-11-15', updated: '2026-11-16' },
    tagline: 'Expo React Native app for mastering hiragana & katakana with stroke canvas and AI coaching.',
    summary:
      'Solo mobile build guiding learners from basic kana rows to mixed-script fluency using smoothed freehand drawing, spaced review, Supabase sync, and Gemini nudges.',
    domains: ['App Development', 'AI/ML', 'Cloud'],
    stack: ['React Native', 'Expo', 'TypeScript', 'Supabase', 'Gemini', 'ElevenLabs', 'FCM'],
    tags: ['mobile', 'expo', 'spaced-repetition', 'canvas'],
    role: 'Solo Creator',
    status: 'prototype',
    repo: 'https://github.com/thanmaydr0/Japanese-Flashcards',
    demo: null,
    highlights: [
      'Smoothed freehand kana writing canvas with stroke guides for finger or stylus input.',
      'Supabase Auth (email + Google OAuth) with seamless guest-to-account progress upgrade.',
      'Server-side Supabase Edge Functions for Gemini practice-coach nudges, ElevenLabs audio, and FCM reminders.',
    ],
    briefing:
      'Built solo to turn daily hiragana and katakana practice into an adaptive mobile loop instead of static flashcards. Japy schedules study plans around available time and adjusts completion estimates from real review accuracy.',
    architecture:
      'Expo React Native TypeScript client backed by Supabase Postgres (`kana-path` in `ap-south-1`). Edge Functions (`practice-coach`, `japanese-audio`, and `daily-study-nudges`) keep Gemini, ElevenLabs, and Firebase messaging secrets strictly server-side.',
    buildLog:
      'Built the mobile UI, kana progression tracks, custom fox streak launcher icons, OAuth deep-link callback (`kanapath://google-auth`), and Supabase migrations.',
    challenges:
      'Keeping realtime feedback, audio playback triggers, and cross-device progress sync snappy without blocking the writing canvas interaction.',
    outcome:
      'Core learning tracks, canvas, and cloud functions implemented. TODO(user): Add public APK / Expo preview link and real learner metrics when released.',
    nextSteps:
      'Complete production EAS Android release build and publish public demo video.',
  },
  {
    slug: 'couple-app',
    title: 'Us — The Couple App',
    codename: 'MSN-03 // DUAL_LINK',
    tier: 'FLAGSHIP',
    semester: 5,
    dates: { created: '2026-10-11', updated: '2026-11-26' },
    tagline: 'Private Android-first Expo SDK 57 space with realtime partner presence and custom dark noir UI.',
    summary:
      'Solo-engineered React Native + Supabase app featuring email/password auth, live partner presence, home dashboard, and high-craft dark theme design mockups.',
    domains: ['App Development', 'Full-Stack', 'Backend'],
    stack: ['React Native', 'Expo SDK 57', 'TypeScript', 'Supabase', 'SQL'],
    tags: ['expo', 'android', 'realtime', 'supabase'],
    role: 'Solo Creator',
    status: 'prototype',
    repo: 'https://github.com/thanmaydr0/couple_app',
    demo: null,
    highlights: [
      'Expo Router mobile client with Supabase authentication and realtime partner presence.',
      'Custom dark noir design system (home dashboard, chat, memories, and mini-game layouts).',
      'Configured for EAS cloud APK builds and OTA updates.',
    ],
    briefing:
      'Designed and built solo as a dedicated two-person Android space stripped of noisy social feeds — focusing on live partner status, shared moments, and crisp dark-mode ergonomics.',
    architecture:
      'Built on Expo SDK 57 with file-based Expo Router, TypeScript strictness, and a Supabase Postgres/Realtime backend handling auth sessions, partner pairing, and anniversary/profile state.',
    buildLog:
      'Shipped authentication, home dashboard, partner presence, and settings screens alongside a dark-theme UI handoff suite (`qa-home`, `qa-chat`, `memories-noir`).',
    challenges:
      'Realtime state synchronization — keeping partner presence accurate across mobile background/foreground transitions without stale online indicators.',
    outcome:
      'Core auth, presence, and dashboard modules are live in repo; chat, memories, calls, and mini-games remain staged as upcoming modules. TODO(user): Add APK download or walkthrough link once complete.',
    nextSteps:
      'Finish implementing realtime chat threads, shared memories gallery, and WebRTC voice/video signaling.',
  },
  {
    slug: 'atomquest',
    title: 'AtomQuest',
    codename: 'MSN-04 // OKR_CORE',
    tier: 'FLAGSHIP',
    semester: 4,
    dates: { created: '2026-05-16', updated: '2026-05-18' },
    tagline: 'Enterprise Goal Performance & OKR Management Portal built for Hackathon 2026.',
    summary:
      'Solo-built React 18 + Supabase OKR system featuring three role workflows (Employee, Manager, Admin), PostgreSQL RLS security, Outbox webhooks, and AI Coach Edge Functions.',
    domains: ['Full-Stack', 'Cloud', 'AI/ML'],
    stack: ['React 18', 'TypeScript', 'Tailwind CSS', 'Supabase RLS', 'Three.js', 'SQL'],
    tags: ['hackathon', 'okr', 'postgres-rls', 'edge-functions'],
    role: 'Solo Creator',
    status: 'prototype',
    repo: 'https://github.com/thanmaydr0/AtomQuest',
    demo: null,
    highlights: [
      'Transactional Outbox pattern paired with Supabase Edge Function webhooks.',
      'Strict PostgreSQL Row-Level Security (RLS) separating Employee, Manager, and Admin views.',
      'Integrated ai-coach natural-language analytics query function and Google Sheets live sync.',
    ],
    briefing:
      'Built for Hackathon 2026 to take goal-tracking beyond plain CRUD into a role-segregated OKR portal with server-enforced integrity and automated review flows.',
    architecture:
      'React 18 + TypeScript + Tailwind frontend wired to Supabase Postgres, database triggers, and Edge Functions. Weightage calculations, approval locks, and timestamping execute server-side behind RLS policies.',
    buildLog:
      'Implemented dynamic 100% weightage meters for employees, approve/return feedback queues for managers, organization-wide analytics views, and a guided `react-joyride` walkthrough.',
    challenges:
      'Enforcing role-isolated RLS policies and reliable asynchronous webhook delivery without introducing client-side trust gaps.',
    outcome:
      'Completed hackathon build with SQL migrations and full role workflows. TODO(user): Confirm whether `https://www.teser.in` from README is live and add verified hackathon results.',
    nextSteps:
      'Verify live production deployment URL and attach screenshots from a running instance.',
  },
  {
    slug: 'student-tracker',
    title: 'EduPredict (Student Tracker)',
    codename: 'MSN-05 // EDUPREDICT',
    tier: 'FLAGSHIP',
    semester: 4,
    dates: { created: '2026-04-22', updated: '2026-09-09' },
    tagline: 'Full-stack & mobile student analytics monorepo with ML prediction pipelines and Supabase.',
    summary:
      'Multi-role academic tracking platform spanning React web, Expo mobile, Express API, FastAPI/PyTorch/OpenCV ML services, and 31 Supabase Edge Functions.',
    domains: ['Full-Stack', 'AI/ML', 'App Development', 'Cloud'],
    stack: [
      'React',
      'TypeScript',
      'React Native / Expo',
      'Express',
      'FastAPI',
      'PyTorch',
      'OpenCV',
      'Supabase',
      'Terraform',
    ],
    tags: ['monorepo', 'edtech', 'ml', 'supabase', 'terraform'],
    role: 'Solo Creator',
    status: 'prototype',
    repo: null,
    demo: null,
    highlights: [
      'Four distinct personas (Students, Mentors, Parents, Admins) sharing an npm workspaces core.',
      'Combines web dashboard, Expo mobile client, Express API, and Python FastAPI/PyTorch services.',
      'Backed by 57 SQL migration/RLS scripts and Terraform infrastructure definitions.',
    ],
    briefing:
      'Engineered to give students, mentors, and parents a unified signal on academic progress, attendance, and early risk indicators rather than fragmented spreadsheets.',
    architecture:
      'Monorepo (`apps/web`, `apps/mobile`, `apps/api`, `packages/shared`) paired with Python ML modules (PyTorch, OpenCV, Pandas), 31 Supabase Edge Functions, PostgreSQL RLS, and Docker/Terraform configs.',
    buildLog:
      'Iterated across 297 workspace files covering ERP schema setup, role-based RLS policies for mentors and parents, and mobile push token registration.',
    challenges:
      'Coordinating multi-role RLS rules without parent/mentor recursion bugs while keeping web, mobile, and Python prediction services aligned on shared schemas.',
    outcome:
      'Comprehensive monorepo architecture documented in `ARCHITECTURE.md`. TODO(user): Confirm public GitHub repository visibility (`student_tracker` vs `student_mentor_dahsboard`) and demo link.',
    nextSteps:
      'Publish cleaned public repository mirror and record live demo walkthrough.',
  },
  {
    slug: 'workflow-os',
    title: 'WorkFlowOS',
    codename: 'MSN-06 // AGENT_DAEMON',
    tier: 'FLAGSHIP',
    semester: 5,
    dates: { created: '2026-09-27', updated: '2026-09-27' },
    tagline: 'AI desktop agent that observes repeated digital work and converts sequences into automations.',
    summary:
      'Solo-built Electron + React + FastAPI desktop automation system combining OS activity observation, scikit-learn pattern detection, and user-approved execution.',
    domains: ['AI/ML', 'Full-Stack', 'Systems'],
    stack: ['Electron', 'React', 'TypeScript', 'FastAPI', 'Python', 'scikit-learn', 'Supabase'],
    tags: ['desktop-agent', 'automation', 'electron', 'fastapi', 'ml'],
    role: 'Solo Creator',
    status: 'prototype',
    repo: null,
    demo: null,
    highlights: [
      'Modular Electron + Vite + React desktop shell communicating with a local Python 3.11 FastAPI daemon.',
      'Shared TypeScript types and JSON schemas bridging the desktop UI, Python agent, and Supabase.',
      'Human-in-the-loop approval flow before executing synthesized automations.',
    ],
    briefing:
      'WorkFlowOS tackles repetitive daily computer tasks from first principles: watch digital workflow patterns locally, detect repeated sequences, propose structured automations, and run them only once approved.',
    architecture:
      'Four-part layout: `desktop-app/` (Electron + React + TypeScript UI), `agent/` (Python 3.11 FastAPI + uvicorn + scikit-learn sequence detector), `shared/` schemas, and `supabase/` persistence/edge functions.',
    buildLog:
      'Built solo in 5th semester (`C:/5thsem/Projects/workflow_os`), structuring typed IPC and FastAPI endpoints between the local OS daemon and Electron dashboard.',
    challenges:
      'OS observation — capturing meaningful desktop context reliably on Windows without excessive noise or fragile hooks.',
    outcome:
      'Core Electron shell, Python agent service, and shared schemas built locally. TODO(user): Link public GitHub repo (not yet visible under `thanmaydr0`) and demo video.',
    nextSteps:
      'Push repository publicly and attach a short screen capture showing sequence detection -> approved execution.',
  },
  {
    slug: 'gradecraft',
    title: 'GradeCraft',
    codename: 'SEC-07 // OCR_EVAL',
    tier: 'SECONDARY',
    semester: 5,
    dates: { created: '2026-11-29', updated: '2026-12-03' },
    tagline: 'Parallel AI answer-booklet OCR, examiner question-mapping verification, and Gemini grading.',
    summary:
      'Solo FastAPI + React + Supabase platform enabling examiners to audit left-margin question anchors on up to 10 PDF booklets in parallel before running Gemini evaluations.',
    domains: ['AI/ML', 'Full-Stack', 'Backend'],
    stack: ['Python', 'FastAPI', 'React', 'Tailwind CSS', 'Supabase', 'Gemini', 'Docker'],
    tags: ['ocr', 'gemini', 'edtech', 'fastapi', 'render'],
    role: 'Solo Creator',
    status: 'prototype',
    repo: 'https://github.com/thanmaydr0/gradecraft',
    demo: null,
    highlights: [
      'Processes up to 10 PDF scripts concurrently with shared Gemini quota backoff and key/model rotation.',
      'Independent left-margin anchor verification + visual audit flagging uncertain mappings for human review.',
      'Private Supabase Storage + Postgres caching with Render `render.yaml` deployment blueprint.',
    ],
    briefing:
      'GradeCraft streamlines answer-script evaluation without handing blind control to an LLM: OCR and question mapping stay auditable so an examiner verifies every boundary before parallel grading starts.',
    architecture:
      'React + Vite frontend backed by a Python FastAPI server, Supabase Postgres/Storage, and a custom rate-aware Gemini scheduler with exponential backoff and cached OCR/reference parses.',
    buildLog:
      'Built solo in late 5th semester (`gradecraft`), adding multi-stage Docker + Render deployment configuration.',
    challenges:
      'Handling Gemini rate limits cleanly across parallel script OCR and avoiding mismatched question anchors on messy handwritten margins.',
    outcome:
      'Full pipeline and Render blueprint ready in repo. TODO(user): Add live deployment URL or benchmark metrics once hosted.',
    nextSteps:
      'Wire live Render service and run throughput benchmarks on sample non-sensitive test booklets.',
  },
  {
    slug: 'voice-rag',
    title: 'Voice RAG Trilingual Assistant',
    codename: 'SEC-08 // TRI_VOICE',
    tier: 'SECONDARY',
    semester: 5,
    dates: { created: '2026-08-20', updated: '2026-08-29' },
    tagline: 'Hindi, English, and Kannada voice-first grounded Q&A interface deployed via Docker.',
    summary:
      'Solo React/TS + FastAPI assistant combining server-side ElevenLabs speech-to-text, audio playback confirmation, and Modal-hosted RAG inference across three languages.',
    domains: ['AI/ML', 'Full-Stack', 'Cloud'],
    stack: ['React', 'TypeScript', 'FastAPI', 'Python', 'Docker', 'ElevenLabs STT', 'Modal'],
    tags: ['rag', 'voice-ai', 'trilingual', 'docker', 'huggingface-spaces'],
    role: 'Solo Creator',
    status: 'prototype',
    repo: 'https://github.com/thanmaydr0/voice_rag',
    demo: null,
    highlights: [
      'Supports Hindi, English, and Kannada grounded questions on one unified chat surface.',
      'Keeps ElevenLabs and Modal credentials strictly server-side inside the Docker container.',
      'Plays back recorded audio + transcription for user confirmation before querying the RAG endpoint.',
    ],
    briefing:
      'Built to make grounded knowledge retrieval accessible by voice in English, Hindi, and Kannada without exposing third-party AI API keys to the browser.',
    architecture:
      'Dockerized Hugging Face Space serving a Vite React/TypeScript chat UI and Python FastAPI proxy that transcribes speech via ElevenLabs and forwards confirmed text to Modal.',
    buildLog:
      'Shipped UI primitives, server-side audio transcription endpoints, and Dockerfile packaging.',
    challenges:
      'Designing a clean record-confirm-query loop so noisy speech transcriptions can be verified before hitting the RAG model.',
    outcome:
      'Docker Space build completed in repo. TODO(user): Link live Hugging Face Space URL when published.',
    nextSteps:
      'Add live Hugging Face Space URL and latency telemetry.',
  },
  {
    slug: 'offline-upi',
    title: 'OfflinePay',
    codename: 'SEC-09 // OFFLINE_LEDGER',
    tier: 'SECONDARY',
    semester: 5,
    dates: { created: '2026-10-18', updated: '2026-10-20' },
    tagline: 'Offline-capable payment hackathon monorepo with Expo Android app, SQLite ledger, Solidity & Kotlin.',
    summary:
      'Solo TypeScript + Express + Expo hackathon architecture modeling offline-resilient integer paise/USDC settlement with automated root-level typecheck and tests.',
    domains: ['App Development', 'Full-Stack', 'Systems'],
    stack: ['TypeScript', 'React Native / Expo', 'Express', 'SQLite', 'Solidity', 'Kotlin'],
    tags: ['hackathon', 'fintech-prototype', 'offline-first', 'monorepo'],
    role: 'Solo Creator',
    status: 'prototype',
    repo: 'https://github.com/thanmaydr0/offline_upi',
    demo: null,
    highlights: [
      'Stores ledger values strictly in integer paise and USDC base units to avoid floating-point drift.',
      'Automatic SQLite migrations on Express server startup.',
      'Includes Expo Android dev-client mobile app alongside Kotlin and Solidity modules.',
    ],
    briefing:
      'Built solo for a hackathon scenario exploring how peer-to-peer payment workflows can queue and reconcile deterministically when connectivity drops.',
    architecture:
      'Monorepo linking `mobile/` (Expo Android dev-client + Kotlin native hooks), an Express + TypeScript backend with SQLite auto-migrations, and smart-contract prototypes.',
    buildLog:
      'Wrote formal specification docs (`SPEC.md`, `RULES.md`), backend ledger migrations, and test/typecheck scripts.',
    challenges:
      'Maintaining strict integer unit consistency and replay-safe ledger state across offline/online boundaries.',
    outcome:
      'Hackathon monorepo and automated checks completed. TODO(user): Add hackathon name/outcome or demo clip if available.',
    nextSteps:
      'Record end-to-end offline-to-sync demo flow.',
  },
  {
    slug: 'realtime-chess',
    title: 'Realtime Multiplayer Chess',
    codename: 'SEC-10 // KING_SYNC',
    tier: 'SECONDARY',
    semester: 5,
    dates: { created: '2026-09-04', updated: '2026-09-04' },
    tagline: 'Authoritative Socket.IO multiplayer chess with WebRTC P2P video calling and 60s rejoin.',
    summary:
      'Solo-built because it was fun: full-stack chess arena using chess.js server authority, custom 8x8 SVG board, shareable room codes, takebacks, chat, and WebRTC video.',
    domains: ['Full-Stack', 'Backend', 'Frontend'],
    stack: ['React', 'TypeScript', 'Express', 'Socket.IO', 'WebRTC', 'chess.js'],
    tags: ['multiplayer', 'websockets', 'webrtc', 'game-dev'],
    role: 'Solo Creator',
    status: 'shipped',
    repo: 'https://github.com/thanmaydr0/realtime-chess',
    demo: null,
    highlights: [
      'Server holds authoritative chess.js game state — invalid moves are rejected centrally.',
      'Custom 8x8 SVG board with zero external image assets, plus spectator mode & 60s reconnect window.',
      'Peer-to-peer WebRTC video calling with TURN relay fallback and throttled in-room chat.',
    ],
    briefing:
      'Built solo purely for the fun of engineering an authoritative real-time game loop with integrated peer-to-peer video and zero external board graphics.',
    architecture:
      'Node + Express + Socket.IO backend validates every move via `chess.js` and broadcasts FEN/SAN updates. The Vite + React client mirrors legal drags locally and negotiates WebRTC video streams with optional TURN credentials.',
    buildLog:
      'Implemented room codes, time controls with increment, takeback/draw limits, end-to-end TypeScript smoke test (`smoke-test.ts`), and two-service `render.yaml` deployment.',
    challenges:
      'Coordinating reconnect grace timers (60s rejoin window) alongside WebRTC offer/answer signaling without leaking stale room state.',
    outcome:
      'Verified server flow with automated `smoke-test.ts` covering checkmate, takebacks, rematch, and video signaling. TODO(user): Share Render live URL when deployed.',
    nextSteps:
      'Deploy `chess-server` and `chess-client` blueprint to Render for instant two-player links.',
  },
  {
    slug: 'ict-silver-bullet',
    title: 'ICT Silver Bullet',
    codename: 'SEC-11 // SILVER_FVG',
    tier: 'SECONDARY',
    semester: 5,
    dates: { created: '2026-09-21', updated: '2026-10-20' },
    tagline: 'Algorithmic market-structure research pipeline + Expo Android FVG push alert receiver (demo only).',
    summary:
      'Solo Python/FastAPI/React strategy verification pipeline paired with an Expo SDK 58 Android app turning Supabase FVG pushes into incoming-call-style alerts.',
    domains: ['Backend', 'AI/ML', 'App Development'],
    stack: ['Python', 'FastAPI', 'React', 'TypeScript', 'Expo SDK 58', 'Supabase', 'Pandas'],
    tags: ['backtesting', 'fastapi', 'expo', 'research'],
    role: 'Solo Creator',
    status: 'prototype',
    repo: 'https://github.com/thanmaydr0/ict-silver-bullet',
    demo: null,
    highlights: [
      'Strictly targets MT5 demo accounts with explicit lookahead checks and deviation logging.',
      'Pairs a FastAPI + React telemetry backend with an Expo Android incoming-call-style push alert client.',
      'Enforces single-source-of-truth risk limits under `config/limits.yaml`.',
    ],
    briefing:
      'Built to test systematic rule-based ICT Silver Bullet setup detection against historical demo data without mixing theoretical blueprint assumptions with verified evidence.',
    architecture:
      'Split across the `ict-silver-bullet` Python/FastAPI research & MT5 demo probe engine (`sem5/Projects/forex_ict`) and the paired `silver_bullet` Expo SDK 58 mobile alert app receiving Supabase data-only pushes.',
    buildLog:
      'Implemented historical probe scripts, parquet data pipelines, React telemetry views, and cloud-build Expo Android alert screens.',
    challenges:
      'Eliminating lookahead bias in bar-by-bar simulation and delivering wake-screen Android alerts reliably without running market scans on the phone.',
    outcome:
      'Research pipeline and paired mobile alert app built for demo evaluation only (no live capital metrics claimed).',
    nextSteps:
      'Document reproducible historical test harness outputs cleanly.',
  },
  {
    slug: 'sahayak',
    title: 'Sahayak',
    codename: 'SEC-12 // SCHOLAR_NET',
    tier: 'SECONDARY',
    semester: 5,
    dates: { created: '2026-11-30', updated: '2026-12-02' },
    tagline: 'Expo Android app for Indian scholarship discovery and citizen-service case tracking.',
    summary:
      'Solo-built mobile + FastAPI + Supabase RLS platform matching Indian scholarship eligibility on-device for under-18 students while securing adult accounts in Postgres.',
    domains: ['App Development', 'Backend', 'Full-Stack'],
    stack: ['React Native', 'Expo', 'TypeScript', 'FastAPI', 'Python', 'Supabase RLS', 'SQL'],
    tags: ['civic-tech', 'scholarships', 'privacy-by-design', 'mobile'],
    role: 'Solo Creator',
    status: 'prototype',
    repo: 'https://github.com/thanmaydr0/Sahayak',
    demo: null,
    highlights: [
      'Privacy-first split: under-18 scholarship matching profiles stay strictly on-device.',
      'Captures domicile, study level, income/social category, and hosteller status without requesting birth dates.',
      'Adult authenticated profiles sync via Supabase with Row-Level Security.',
    ],
    briefing:
      'Sahayak helps Indian students navigate fragmented scholarship eligibility rules and citizen-service tracking without forcing minors to upload sensitive personal profiles to the cloud.',
    architecture:
      'Monorepo uniting `mobile/` (Expo React Native + TypeScript), `backend/` (Python FastAPI), and `database/` (SQL migrations + Supabase RLS policies).',
    buildLog:
      'Built onboarding survey flows, source-linked scholarship catalogue matching logic, and RLS-backed persistence.',
    challenges:
      'Balancing rich eligibility filtering across domicile/income/category rules while honoring strict on-device storage for under-18 learners.',
    outcome:
      'Onboarding, catalogue matching, and backend schemas implemented in repo. TODO(user): Share APK or demo walkthrough once ready.',
    nextSteps:
      'Expand verified scholarship catalogue entries and ship signed Android APK.',
  },
  {
    slug: 'voltgrid',
    title: 'VoltGrid',
    codename: 'SEC-13 // RELAY_GRID',
    tier: 'SECONDARY',
    semester: 5,
    dates: { created: '2026-09-28', updated: '2026-09-29' },
    tagline: 'TypeScript Turborepo workspace featuring voltgrid-relayer and testnet/mainnet contract scripts.',
    summary:
      'Solo exploratory TypeScript monorepo built for fun around smart-contract compilation, verification, and a dedicated relayer service.',
    domains: ['Backend', 'Systems'],
    stack: ['TypeScript', 'Turborepo', 'Node.js'],
    tags: ['turborepo', 'relayer', 'web3', 'typescript'],
    role: 'Solo Creator',
    status: 'prototype',
    repo: 'https://github.com/thanmaydr0/voltgrid',
    demo: null,
    highlights: [
      'Monorepo orchestrated via Turborepo (`dev`, `build`, `compile`, `test`, `lint`).',
      'Dedicated `voltgrid-relayer` workspace with automated testnet/mainnet verification tasks.',
    ],
    briefing:
      'Built solo out of curiosity (`because it was fun`) to experiment with a structured TypeScript relayer architecture inside a Turborepo workspace.',
    architecture:
      'Turborepo multi-package workspace under `packages/*` centering on `voltgrid-relayer` and contract compilation/deployment pipelines.',
    buildLog:
      'Configured workspace build, lint, test, and testnet/mainnet deployment scripts on GitHub (`thanmaydr0/voltgrid`).',
    challenges:
      'TODO(user): Add specific architectural challenge and relayer scope notes once repo README is written.',
    outcome:
      'Monorepo scaffold and relayer scripts pushed to GitHub. TODO(user): Add README summary and testnet explorer link if deployed.',
    nextSteps:
      'Write a concise project README detailing the relayer protocol and testnet contracts.',
  },
  {
    slug: 'forex-trading',
    title: 'HFT Forex AI Agent',
    codename: 'SEC-14 // HFT_SIM',
    tier: 'SECONDARY',
    semester: 4,
    dates: { created: '2026-05-01', updated: '2026-10-21' },
    tagline: 'MT5 demo-account trading runner, backtester, RL feedback loop, and React/Expo dashboards.',
    summary:
      'Solo experimental suite built for fun combining Python backtesting (`forex_auto`), MT5 demo bridge, news sentiment, and multi-surface monitoring (`hft-dashboard` + `forex_real`).',
    domains: ['AI/ML', 'Full-Stack', 'App Development'],
    stack: ['Python', 'React', 'TypeScript', 'Expo', 'SQL', 'Supabase'],
    tags: ['quant-simulation', 'backtesting', 'dashboard', 'mt5-demo'],
    role: 'Solo Creator',
    status: 'prototype',
    repo: 'https://github.com/thanmaydr0/forex_real',
    demo: null,
    highlights: [
      'Unified suite merging `forex_trading` runner, `forex_auto` `scalp_atr_v1` backtester, and `forex_real` correlation previews.',
      'Enforces pre-launch MT5 Demo Account verification via `LAUNCH_CHECKLIST.md`.',
      'Includes React web dashboard (`hft-dashboard`) and Expo mobile companion (`hft-dashboard-app`).',
    ],
    briefing:
      'Built solo for fun to explore how event-driven news modules, reinforcement feedback loops, and real-time web/mobile telemetry fit together around a simulated MT5 demo feed.',
    architecture:
      'Python runner (`main_hft_runner.py`, `mt5_bridge.py`, `news_trader.py`, `rl_feedback.py`, `backtest_hft.py`) backed by Supabase SQL schemas and observed from React + Expo dashboards.',
    buildLog:
      'Merged the 4th-sem HFT prototype, 5th-sem `scalp_atr_v1` no-order 14-day backtester, and `forex_real` mobile correlation views into one documented entry.',
    challenges:
      'Synchronizing demo MT5 ticks cleanly across async Python workers, Supabase persistence, and mobile dashboards without blocking execution loops.',
    outcome:
      'Ran strictly on demo accounts and offline historical JSONL/MT5 data; no real-money returns claimed.',
    nextSteps:
      'Keep offline backtester artifacts modular and add reproducible simulation logs.',
  },

  // ARCHIVE ENTRIES
  {
    slug: 'realitycheck-membrain',
    title: 'RealityCheck (MemBrain)',
    codename: 'ARC-15 // REALITY_GAP',
    tier: 'ARCHIVE',
    semester: 4,
    dates: { created: '2026-03-24', updated: '2026-03-25' },
    tagline: 'AI behavioral tracking and counterfactual simulation dashboard via MemBrain MCP.',
    summary:
      'Compares logged user intentions against tracked screen activity using MemBrain MCP sub-graphs, OpenAI insights, and an interactive Cytoscape.js graph.',
    domains: ['Full-Stack', 'AI/ML'],
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Framer Motion', 'Express', 'Cytoscape.js', 'Supabase'],
    tags: ['mcp', 'graph-ui', 'behavioral-analytics'],
    role: 'Hackathon Builder',
    status: 'archived',
    repo: 'https://github.com/thanmaydr0/membrain',
    demo: null,
    highlights: [
      'Integrates MemBrain MCP (`getGraphHubs`, `getGraphNeighborhood`) with Supabase Realtime.',
      'Interactive Cytoscape.js "Reality Gap" visualization with Web-Push notifications.',
    ],
    briefing:
      'RealityCheck connects what you intended to build with how your screen time actually unfolded, rendering the gap inside a physics-driven graph dashboard.',
    architecture:
      'React + Framer Motion + Cytoscape.js frontend paired with an Express + node-cron backend, OpenAI insights, and Supabase Realtime.',
    buildLog:
      'Built during 4th semester (`code_blooded` / `membrain`, also branched with team repo `membran-v2`).',
    challenges:
      'Mapping live MemBrain MCP neighborhood graphs cleanly onto Cytoscape nodes at smooth frame rates.',
    outcome:
      'Archived hackathon dashboard.',
    nextSteps:
      'TODO(user): Confirm solo vs team split on `membran-v2` if showcasing further.',
  },
  {
    slug: 'disasternet',
    title: 'DisasterNet',
    codename: 'ARC-16 // MESH_SOS',
    tier: 'ARCHIVE',
    semester: 4,
    dates: { created: '2026-03-13', updated: '2026-03-14' },
    tagline: 'Offline-first emergency communication PWA for disaster infrastructure blackouts.',
    summary:
      'Built during BMS Hackathon so emergency coordination features continue working entirely offline after first load.',
    domains: ['Frontend', 'Full-Stack'],
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Python', 'PWA'],
    tags: ['hackathon', 'offline-first', 'pwa'],
    role: 'Hackathon Builder',
    status: 'archived',
    repo: 'https://github.com/thanmaydr0/bms_hackathon',
    demo: null,
    highlights: [
      'Offline-first Progressive Web App architecture with local persistence.',
      'Built under BMS Hackathon sprint constraints.',
    ],
    briefing:
      'DisasterNet models emergency response communication when cellular and broadband infrastructure goes dark.',
    architecture:
      'React + TypeScript + Tailwind PWA client paired with Python backend scripts and local caching.',
    buildLog:
      'Built at BMS Hackathon in March 2026 (`C:/4thsem/bms_hackathon`).',
    challenges:
      'Designing deterministic offline UI flows that degrade cleanly with zero network access.',
    outcome:
      'Archived BMS Hackathon prototype.',
    nextSteps:
      'Archived reference build.',
  },
  {
    slug: 'algoforge',
    title: 'AlgoForge (LeetCode 100)',
    codename: 'ARC-17 // DSA_100',
    tier: 'ARCHIVE',
    semester: 4,
    dates: { created: '2026-03-09', updated: '2026-03-12' },
    tagline: 'Brutalist terminal DSA prep platform with 100 curated problems and Socratic AI tutor.',
    summary:
      'Full-stack PWA featuring 100 competitive programming problems across 14 topics, streaming OpenAI SSE hints, and 180-day CSS heatmaps.',
    domains: ['Full-Stack', 'AI/ML'],
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Zustand', 'Supabase', 'OpenAI SSE'],
    tags: ['dsa', 'pwa', 'socratic-ai'],
    role: 'Solo Creator',
    status: 'archived',
    repo: 'https://github.com/thanmaydr0/leetcode_100',
    demo: null,
    highlights: [
      '100 curated problems across 14 algorithmic patterns with Python and C++ guidance.',
      'Real-time SSE Socratic AI coach via Supabase Edge Functions and keyboard shortcuts.',
    ],
    briefing:
      'Built to drill 100 array and algorithmic problems inside a dark terminal-inspired workspace instead of jumping between disconnected tabs.',
    architecture:
      'React + Zustand + Tailwind PWA backed by Supabase RLS tables and a Deno streaming Edge Function.',
    buildLog:
      'Created problem seeders, 180-day CSS heatmaps, and Render static deployment blueprint.',
    challenges:
      'Streaming Socratic hints cleanly over SSE without leaking full answers prematurely.',
    outcome:
      'Archived study & prep tool.',
    nextSteps:
      'Archived.',
  },
  {
    slug: 'skillos',
    title: 'SkillOS (HackXIndia / InnovateX)',
    codename: 'ARC-18 // SKILL_BRIDGE',
    tier: 'ARCHIVE',
    semester: 4,
    dates: { created: '2026-01-21', updated: '2026-03-02' },
    tagline: 'AI-powered learning OS with Cognitive Firewall distraction blocker and Chrome extension.',
    summary:
      'Hackathon build generating personalized "Skill Bridges" and fit scores from any job description or documentation page.',
    domains: ['Full-Stack', 'AI/ML', 'Browser Extensions'],
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Supabase', 'Chrome Extension'],
    tags: ['hackathon', 'edtech', 'chrome-extension'],
    role: 'Hackathon Builder',
    status: 'archived',
    repo: 'https://github.com/thanmaydr0/HackXIndia-Hackathon-2026',
    demo: null,
    highlights: [
      'Combines a React learning workspace (`HackXIndia-Hackathon-2026`) and `InnovateX` Chrome extension.',
      'Cognitive Firewall Pomodoro focus mode paired with AI fit/gap analysis.',
    ],
    briefing:
      'SkillOS turns arbitrary documentation or job listings into structured gap plans and focused study sprints.',
    architecture:
      'React + TypeScript + Supabase Edge Functions alongside a Manifest Chrome extension (`skillos/chrome-extension`).',
    buildLog:
      'Developed across HackXIndia 2026 (`HackXIndia-Hackathon-2026`) and iterated in `InnovateX`.',
    challenges:
      'Extracting clean page context inside the Chrome extension for fast gap-analysis prompts.',
    outcome:
      'Archived hackathon build.',
    nextSteps:
      'Archived.',
  },
  {
    slug: 'orbit-cybersecurity',
    title: 'ORBIT Cybersecurity & Privacy',
    codename: 'ARC-19 // SEC_ORBIT',
    tier: 'ARCHIVE',
    semester: 5,
    dates: { created: '2026-10-23', updated: '2026-10-29' },
    tagline: 'Interactive NPTEL Cybersecurity & Privacy study companion with SHA-256 visual labs.',
    summary:
      'Vite + React study tool turning 12 weeks of cybersecurity coursework into interactive CIA/attack/cryptography explainers and timed mock exams.',
    domains: ['Frontend', 'Cybersecurity'],
    stack: ['React', 'JavaScript', 'HTML/CSS', 'Web Crypto SHA-256'],
    tags: ['cybersecurity', 'visual-explainer', 'nptel'],
    role: 'Solo Creator',
    status: 'archived',
    repo: 'https://github.com/thanmaydr0/nptel',
    demo: null,
    highlights: [
      '12 interactive visual explainers including live SHA-256 hashing, CIA triad, and DPDP Act notes.',
      'Build-time Markdown compiler (`compile-content.mjs`) and 180-minute timed mock exam engine.',
    ],
    briefing:
      'Built while studying Cybersecurity & Privacy to replace passive PDF reading with interactive cryptographic and policy explainers.',
    architecture:
      'Compile-time Markdown parser feeding structured React lesson modules, concept atlases, and persisted quiz state.',
    buildLog:
      'Authored 12 weekly study modules, visual labs, and accessible SVG diagrams.',
    challenges:
      'Keeping interactive diagrams keyboard-accessible and honest about simplified cryptographic assumptions.',
    outcome:
      'Complete personal cybersecurity study companion.',
    nextSteps:
      'Archived study tool.',
  },
  {
    slug: 'vtu-exam-prep',
    title: 'VTU Exam Prep',
    codename: 'ARC-20 // EXAM_FORGE',
    tier: 'ARCHIVE',
    semester: 4,
    dates: { created: '2026-06-15', updated: '2026-07-29' },
    tagline: 'Exam preparation workspace for VTU BCS401 (ADA) and BAD402 (AI).',
    summary:
      'Distraction-free React + TypeScript study platform featuring past-paper frequency smart plans and progress tracking.',
    domains: ['Frontend', 'Full-Stack'],
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'SQL'],
    tags: ['vtu', 'study-tool', 'frontend'],
    role: 'Solo Creator',
    status: 'archived',
    repo: 'https://github.com/thanmaydr0/4thsem_finals',
    demo: null,
    highlights: [
      'Focused UI for 4th-semester ADA and AI exam preparation.',
      'Frequency-guided topic prioritization and progress tracking.',
    ],
    briefing:
      'Built during 4th-semester finals to structure past-question frequency analysis and revision progress in one clean UI.',
    architecture:
      'Vite + React + TypeScript + Tailwind frontend.',
    buildLog:
      'Built and used for 4th-semester exam prep (`4thsem_finals`).',
    challenges:
      'Organizing multi-module syllabus outlines into a fast distraction-free review interface.',
    outcome:
      'Archived study utility.',
    nextSteps:
      'Archived.',
  },
  {
    slug: 'er-project',
    title: 'Business Entity Resolution',
    codename: 'ARC-21 // ENTITY_RES',
    tier: 'ARCHIVE',
    semester: 5,
    dates: { created: '2026-09-25', updated: '2026-09-27' },
    tagline: 'ML Challenge 2026 pipeline resolving noisy multi-source business identity records.',
    summary:
      'Python + scikit-learn + Pandas entity resolution pipeline tackling noisy commercial record deduplication.',
    domains: ['AI/ML'],
    stack: ['Python', 'Pandas', 'NumPy', 'scikit-learn'],
    tags: ['ml-challenge', 'entity-resolution', 'data-science'],
    role: 'Solo Creator',
    status: 'archived',
    repo: 'https://github.com/thanmaydr0/er_project',
    demo: null,
    highlights: [
      'Modular Python package (`71` source files) with YAML experiment configs.',
      'Tackles partial and noisy multi-source business name/address matching.',
    ],
    briefing:
      'Built for the ML Challenge 2026 Business Entity Resolution problem statement to cluster partial commercial records belonging to the same real-world entity.',
    architecture:
      'Python package structured with blocking/candidate generation, feature scoring via `scikit-learn`, and YAML-driven experiment configs.',
    buildLog:
      'Consolidated `ml_challenge` specification and `er_project` pipeline.',
    challenges:
      'Handling sparse, inconsistent tokens at scale without exploding candidate pair counts.',
    outcome:
      'Archived ML challenge pipeline.',
    nextSteps:
      'Archived.',
  },
  {
    slug: 'studnexus',
    title: 'StudNexus',
    codename: 'ARC-22 // STUDY_NEXUS',
    tier: 'ARCHIVE',
    semester: 5,
    dates: { created: '2026-08-04', updated: '2026-08-04' },
    tagline: 'AI classroom, mindmap generator, study planner, and mock test workspace.',
    summary:
      'Local prototype spanning dashboard, AI classroom notes/mindmaps, study planner, community view, and quiz modules.',
    domains: ['Full-Stack', 'AI/ML'],
    stack: ['Node.js', 'Python'],
    tags: ['edtech', 'study-planner', 'prototype'],
    role: 'Solo Creator',
    status: 'archived',
    repo: null,
    demo: null,
    highlights: [
      'Includes AI classroom concept/mindmap views, planner, quiz mock tests, and credit tracking.',
      'Verified across 20 UI audit captures locally.',
    ],
    briefing:
      'An all-in-one AI study workspace experiment combining structured classroom mindmaps with mock testing.',
    architecture:
      'Node.js + Python workspace prototype (`C:/5thsem/Projects/studnexus`).',
    buildLog:
      'Ran UI audit sweeps across planner, quiz, settings, and classroom views.',
    challenges:
      'Coordinating multi-panel study views (notes, mindmaps, quizzes) without cluttering the interface.',
    outcome:
      'Archived local prototype.',
    nextSteps:
      'Archived.',
  },
  {
    slug: 'sanghathi',
    title: 'Sanghathi Platform',
    codename: 'ARC-23 // SANGHATHI',
    tier: 'ARCHIVE',
    semester: 5,
    dates: { created: '2026-09-21', updated: '2026-09-21' },
    tagline: 'Full-stack student management backend and React frontend platform.',
    summary:
      'Dockerized Express/Node/Python backend and React JSX frontend managing student workflows.',
    domains: ['Full-Stack', 'Backend'],
    stack: ['React', 'Express', 'Node.js', 'Python', 'Docker'],
    tags: ['full-stack', 'college-platform', 'docker'],
    role: 'Builder',
    status: 'archived',
    repo: null,
    demo: null,
    highlights: [
      'Separated backend (`sanghathi-Backend`) and frontend (`sanghathi-Frontend`) services.',
      '421 files across REST APIs, React views, and Docker configuration.',
    ],
    briefing:
      'Full-stack student management portal built to integrate campus data workflows cleanly between a React client and API backend.',
    architecture:
      'Decoupled Express + Python backend paired with a multi-view React frontend and Docker container config.',
    buildLog:
      'Archived locally under `C:/5thsem/Projects/sang`.',
    challenges:
      'Aligning frontend state models with backend API endpoints across multiple user flows.',
    outcome:
      'Archived local project.',
    nextSteps:
      'Archived.',
  },
  {
    slug: 'nimbus-cloudshare',
    title: 'Nimbus Cloud File Sharing',
    codename: 'ARC-24 // NIMBUS_SHARE',
    tier: 'ARCHIVE',
    semester: 5,
    dates: { created: '2026-10-13', updated: '2026-11-15' },
    tagline: 'Vite + React cloud file-sharing workspace prototype with expiring-link controls.',
    summary:
      'Computer Networks mini-application demonstrating browser-local uploads, search filters, per-file share permissions, and expiring link flows.',
    domains: ['Frontend'],
    stack: ['React', 'JavaScript', 'HTML/CSS'],
    tags: ['cloud-ui', 'file-sharing', 'computer-networks'],
    role: 'Solo Creator',
    status: 'archived',
    repo: 'https://github.com/thanmaydr0/cn',
    demo: null,
    highlights: [
      'Clean dashboard with search, filters, per-file sharing settings, and expiring-link UI.',
      'Paired with 5th-semester Computer Networks NS2/Java lab simulations.',
    ],
    briefing:
      'Built alongside 5th-semester Computer Networks coursework as a visual workspace prototype for cloud file access controls.',
    architecture:
      'Vite + React client using browser-local file state and modular share-setting views.',
    buildLog:
      'Shipped dashboard and share settings prototype alongside Tcl/NS2 and Java lab exercises.',
    challenges:
      'Modeling clear permission states and link expiry feedback cleanly in the browser.',
    outcome:
      'Archived academic prototype.',
    nextSteps:
      'Archived.',
  },
];

function serializeYamlValue(value: unknown, indent = 0): string {
  const pad = ' '.repeat(indent);
  if (value === null) return 'null';
  if (typeof value === 'boolean' || typeof value === 'number') return String(value);
  if (typeof value === 'string') return JSON.stringify(value);
  if (Array.isArray(value)) {
    if (value.length === 0) return '[]';
    if (value.every((v) => typeof v !== 'object' || v === null)) {
      return `[${value.map((v) => serializeYamlValue(v)).join(', ')}]`;
    }
    return (
      '\n' +
      value
        .map((item) => {
          if (typeof item === 'object' && item !== null) {
            const entries = Object.entries(item as Record<string, unknown>);
            return entries
              .map(([k, v], idx) =>
                idx === 0
                  ? `${pad}  - ${k}: ${serializeYamlValue(v, indent + 4)}`
                  : `${pad}    ${k}: ${serializeYamlValue(v, indent + 4)}`,
              )
              .join('\n');
          }
          return `${pad}  - ${serializeYamlValue(item)}`;
        })
        .join('\n')
    );
  }
  if (typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>);
    return (
      '\n' +
      entries
        .map(([k, v]) => `${pad}  ${k}: ${serializeYamlValue(v, indent + 2)}`)
        .join('\n')
    );
  }
  return JSON.stringify(String(value));
}

function main(): void {
  const manifestPath = path.join(process.cwd(), 'content', '_raw', 'media-manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as Record<
    string,
    GeneratedMediaEntry
  >;

  const projectsDir = path.join(process.cwd(), 'content', 'projects');
  fs.mkdirSync(projectsDir, { recursive: true });

  for (const p of PROJECTS) {
    const media = manifest[p.slug];
    if (!media) {
      throw new Error(`Missing generated media entry for slug: ${p.slug}`);
    }

    const frontmatter: Record<string, unknown> = {
      slug: p.slug,
      title: p.title,
      codename: p.codename,
      tier: p.tier,
      semester: p.semester,
      dates: p.dates,
      tagline: p.tagline,
      summary: p.summary,
      domains: p.domains,
      stack: p.stack,
      tags: p.tags,
      role: p.role,
      status: p.status,
      featured: p.tier === 'FLAGSHIP',
      repo: p.repo,
      demo: p.demo,
      cover: media.cover,
      coverAvif: media.coverAvif,
      coverSm: media.coverSm,
      blurDataUrl: media.blurDataUrl,
      gallery: media.gallery,
      verifiedMetrics: [],
      highlights: p.highlights,
    };

    const yamlLines = Object.entries(frontmatter).map(([key, val]) => {
      const rendered = serializeYamlValue(val, 0);
      return rendered.startsWith('\n') ? `${key}:${rendered}` : `${key}: ${rendered}`;
    });

    const mdx = `---\n${yamlLines.join('\n')}\n---\n\n## Briefing\n\n${p.briefing}\n\n## Architecture\n\n${p.architecture}\n\n## Build Log\n\n${p.buildLog}\n\n## Challenges\n\n${p.challenges}\n\n## Outcome\n\n${p.outcome}\n\n## Next Steps\n\n${p.nextSteps}\n`;

    fs.writeFileSync(path.join(projectsDir, `${p.slug}.mdx`), mdx, 'utf8');
  }

  console.log(`Wrote ${PROJECTS.length} MDX files -> content/projects/`);
}

main();
