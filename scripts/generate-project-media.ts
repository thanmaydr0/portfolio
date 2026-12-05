import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

export interface ProjectMediaSpec {
  slug: string;
  codename: string;
  title: string;
  tier: 'FLAGSHIP' | 'SECONDARY' | 'ARCHIVE';
  semester: number;
  stack: string[];
  accentHex: string;
  motif: 'waveform' | 'grid' | 'nodes' | 'bars' | 'circuit' | 'shield';
  approvedScreenshots?: Array<{ sourcePath: string; alt: string }>;
}

export interface GeneratedMediaEntry {
  cover: string;
  coverAvif: string;
  coverSm: string;
  blurDataUrl: string;
  gallery: Array<{ src: string; avif: string; alt: string; blurDataUrl: string }>;
}

export const PROJECT_MEDIA_SPECS: ProjectMediaSpec[] = [
  // 6 FLAGSHIPS
  {
    slug: 'soundask',
    codename: 'MSN-01 // AUDIO_TAP',
    title: 'SoundAsk',
    tier: 'FLAGSHIP',
    semester: 5,
    stack: ['JavaScript', 'Chrome Extensions', 'ElevenLabs STT/TTS', 'OpenAI API'],
    accentHex: '#ff2a4b',
    motif: 'waveform',
  },
  {
    slug: 'japanese-flashcards',
    codename: 'MSN-02 // KANA_PATH',
    title: 'Japy — Japanese Flashcards',
    tier: 'FLAGSHIP',
    semester: 5,
    stack: ['React Native', 'Expo', 'TypeScript', 'Supabase', 'Gemini'],
    accentHex: '#ff7a1a',
    motif: 'grid',
  },
  {
    slug: 'couple-app',
    codename: 'MSN-03 // DUAL_LINK',
    title: 'Us — The Couple App',
    tier: 'FLAGSHIP',
    semester: 5,
    stack: ['React Native', 'Expo SDK 57', 'TypeScript', 'Supabase'],
    accentHex: '#ff2a4b',
    motif: 'nodes',
    approvedScreenshots: [
      {
        sourcePath: 'C:/5thsem/Projects/couple_app/docs/design/qa-home.png',
        alt: 'Us app home dashboard UI screen in dark noir theme',
      },
      {
        sourcePath: 'C:/5thsem/Projects/couple_app/docs/design/qa-chat.png',
        alt: 'Us app chat screen UI mockup in dark noir theme',
      },
    ],
  },
  {
    slug: 'atomquest',
    codename: 'MSN-04 // OKR_CORE',
    title: 'AtomQuest',
    tier: 'FLAGSHIP',
    semester: 4,
    stack: ['React 18', 'TypeScript', 'Tailwind CSS', 'Supabase RLS', 'Three.js'],
    accentHex: '#00e5ff',
    motif: 'bars',
  },
  {
    slug: 'student-tracker',
    codename: 'MSN-05 // EDUPREDICT',
    title: 'EduPredict (Student Tracker)',
    tier: 'FLAGSHIP',
    semester: 4,
    stack: ['React', 'Expo', 'FastAPI', 'PyTorch', 'OpenCV', 'Supabase', 'Terraform'],
    accentHex: '#ff2a4b',
    motif: 'nodes',
  },
  {
    slug: 'workflow-os',
    codename: 'MSN-06 // AGENT_DAEMON',
    title: 'WorkFlowOS',
    tier: 'FLAGSHIP',
    semester: 5,
    stack: ['Electron', 'React', 'TypeScript', 'FastAPI', 'Python', 'scikit-learn'],
    accentHex: '#ff7a1a',
    motif: 'circuit',
  },

  // 8 SECONDARIES
  {
    slug: 'gradecraft',
    codename: 'SEC-07 // OCR_EVAL',
    title: 'GradeCraft',
    tier: 'SECONDARY',
    semester: 5,
    stack: ['Python', 'FastAPI', 'React', 'Supabase', 'Gemini', 'Docker'],
    accentHex: '#ff2a4b',
    motif: 'bars',
  },
  {
    slug: 'voice-rag',
    codename: 'SEC-08 // TRI_VOICE',
    title: 'Voice RAG Trilingual Assistant',
    tier: 'SECONDARY',
    semester: 5,
    stack: ['React', 'TypeScript', 'FastAPI', 'Python', 'Docker', 'ElevenLabs'],
    accentHex: '#00e5ff',
    motif: 'waveform',
  },
  {
    slug: 'offline-upi',
    codename: 'SEC-09 // OFFLINE_LEDGER',
    title: 'OfflinePay',
    tier: 'SECONDARY',
    semester: 5,
    stack: ['TypeScript', 'Expo', 'Express', 'SQLite', 'Solidity', 'Kotlin'],
    accentHex: '#ff7a1a',
    motif: 'circuit',
  },
  {
    slug: 'realtime-chess',
    codename: 'SEC-10 // KING_SYNC',
    title: 'Realtime Multiplayer Chess',
    tier: 'SECONDARY',
    semester: 5,
    stack: ['React', 'TypeScript', 'Express', 'Socket.IO', 'WebRTC', 'chess.js'],
    accentHex: '#ff2a4b',
    motif: 'grid',
  },
  {
    slug: 'ict-silver-bullet',
    codename: 'SEC-11 // SILVER_FVG',
    title: 'ICT Silver Bullet',
    tier: 'SECONDARY',
    semester: 5,
    stack: ['Python', 'FastAPI', 'React', 'TypeScript', 'Expo', 'Supabase'],
    accentHex: '#00e5ff',
    motif: 'bars',
  },
  {
    slug: 'sahayak',
    codename: 'SEC-12 // SCHOLAR_NET',
    title: 'Sahayak',
    tier: 'SECONDARY',
    semester: 5,
    stack: ['React Native', 'Expo', 'FastAPI', 'Python', 'Supabase RLS'],
    accentHex: '#ff7a1a',
    motif: 'shield',
  },
  {
    slug: 'voltgrid',
    codename: 'SEC-13 // RELAY_GRID',
    title: 'VoltGrid',
    tier: 'SECONDARY',
    semester: 5,
    stack: ['TypeScript', 'Turborepo', 'VoltGrid Relayer'],
    accentHex: '#ff2a4b',
    motif: 'circuit',
  },
  {
    slug: 'forex-trading',
    codename: 'SEC-14 // HFT_SIM',
    title: 'HFT Forex AI Agent',
    tier: 'SECONDARY',
    semester: 4,
    stack: ['Python', 'React', 'TypeScript', 'Expo', 'SQL', 'MT5 Demo'],
    accentHex: '#00e5ff',
    motif: 'bars',
  },

  // ARCHIVE
  {
    slug: 'realitycheck-membrain',
    codename: 'ARC-15 // REALITY_GAP',
    title: 'RealityCheck (MemBrain)',
    tier: 'ARCHIVE',
    semester: 4,
    stack: ['React', 'Express', 'TypeScript', 'Cytoscape.js', 'MemBrain MCP'],
    accentHex: '#ff2a4b',
    motif: 'nodes',
  },
  {
    slug: 'disasternet',
    codename: 'ARC-16 // MESH_SOS',
    title: 'DisasterNet',
    tier: 'ARCHIVE',
    semester: 4,
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'Python', 'PWA'],
    accentHex: '#ff7a1a',
    motif: 'shield',
  },
  {
    slug: 'algoforge',
    codename: 'ARC-17 // DSA_100',
    title: 'AlgoForge (LeetCode 100)',
    tier: 'ARCHIVE',
    semester: 4,
    stack: ['React', 'TypeScript', 'Zustand', 'Supabase', 'OpenAI SSE'],
    accentHex: '#00e5ff',
    motif: 'grid',
  },
  {
    slug: 'skillos',
    codename: 'ARC-18 // SKILL_BRIDGE',
    title: 'SkillOS (HackXIndia / InnovateX)',
    tier: 'ARCHIVE',
    semester: 4,
    stack: ['React', 'TypeScript', 'Supabase', 'Chrome Extension'],
    accentHex: '#ff2a4b',
    motif: 'circuit',
  },
  {
    slug: 'orbit-cybersecurity',
    codename: 'ARC-19 // SEC_ORBIT',
    title: 'ORBIT Cybersecurity & Privacy',
    tier: 'ARCHIVE',
    semester: 5,
    stack: ['React', 'JavaScript', 'Web Crypto SHA-256'],
    accentHex: '#00e5ff',
    motif: 'shield',
  },
  {
    slug: 'vtu-exam-prep',
    codename: 'ARC-20 // EXAM_FORGE',
    title: 'VTU Exam Prep',
    tier: 'ARCHIVE',
    semester: 4,
    stack: ['React', 'TypeScript', 'Tailwind CSS', 'SQL'],
    accentHex: '#ff7a1a',
    motif: 'grid',
  },
  {
    slug: 'er-project',
    codename: 'ARC-21 // ENTITY_RES',
    title: 'Business Entity Resolution',
    tier: 'ARCHIVE',
    semester: 5,
    stack: ['Python', 'Pandas', 'NumPy', 'scikit-learn'],
    accentHex: '#ff2a4b',
    motif: 'nodes',
  },
  {
    slug: 'studnexus',
    codename: 'ARC-22 // STUDY_NEXUS',
    title: 'StudNexus',
    tier: 'ARCHIVE',
    semester: 5,
    stack: ['Node.js', 'Python'],
    accentHex: '#00e5ff',
    motif: 'bars',
  },
  {
    slug: 'sanghathi',
    codename: 'ARC-23 // SANGHATHI',
    title: 'Sanghathi Platform',
    tier: 'ARCHIVE',
    semester: 5,
    stack: ['React', 'Express', 'Node.js', 'Python', 'Docker'],
    accentHex: '#ff7a1a',
    motif: 'nodes',
  },
  {
    slug: 'nimbus-cloudshare',
    codename: 'ARC-24 // NIMBUS_SHARE',
    title: 'Nimbus Cloud File Sharing',
    tier: 'ARCHIVE',
    semester: 5,
    stack: ['React', 'JavaScript', 'HTML/CSS'],
    accentHex: '#00e5ff',
    motif: 'shield',
  },
];

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderMotifSvg(motif: ProjectMediaSpec['motif'], accent: string, seed: number): string {
  switch (motif) {
    case 'waveform': {
      const bars: string[] = [];
      for (let i = 0; i < 24; i++) {
        const h = 36 + ((Math.sin(i * 0.6 + seed) + 1) * 0.5) * 180;
        const x = 640 + i * 20;
        const y = 340 - h / 2;
        bars.push(
          `<rect x="${x}" y="${y.toFixed(1)}" width="10" height="${h.toFixed(1)}" fill="${accent}" opacity="${i % 3 === 0 ? '0.85' : '0.45'}"/>`,
        );
      }
      return bars.join('');
    }
    case 'grid': {
      const cells: string[] = [];
      for (let r = 0; r < 6; r++) {
        for (let c = 0; c < 6; c++) {
          const active = (r * 7 + c * 3 + seed) % 4 === 0;
          cells.push(
            `<rect x="${660 + c * 74}" y="${130 + r * 74}" width="60" height="60" fill="${active ? accent : '#141622'}" fill-opacity="${active ? '0.5' : '0.9'}" stroke="${accent}" stroke-opacity="0.45" stroke-width="1.5"/>`,
          );
        }
      }
      return cells.join('');
    }
    case 'nodes': {
      const pts = [
        [720, 210],
        [910, 145],
        [1060, 275],
        [870, 355],
        [740, 455],
        [1020, 470],
      ];
      const edges = [
        [0, 1],
        [1, 2],
        [0, 3],
        [3, 2],
        [3, 4],
        [3, 5],
        [4, 5],
      ];
      return [
        ...edges.map(([a, b]) => {
          const p1 = pts[a!]!;
          const p2 = pts[b!]!;
          return `<line x1="${p1[0]}" y1="${p1[1]}" x2="${p2[0]}" y2="${p2[1]}" stroke="${accent}" stroke-opacity="0.55" stroke-width="2"/>`;
        }),
        ...pts.map(
          ([x, y], idx) =>
            `<circle cx="${x}" cy="${y}" r="${idx === 3 ? 22 : 13}" fill="#0c0d14" stroke="${accent}" stroke-width="3"/><circle cx="${x}" cy="${y}" r="5" fill="${accent}"/>`,
        ),
      ].join('');
    }
    case 'bars': {
      const rects: string[] = [];
      for (let i = 0; i < 8; i++) {
        const w = 140 + ((i * 53 + seed * 19) % 300);
        rects.push(
          `<rect x="650" y="${150 + i * 48}" width="440" height="22" fill="#141622" stroke="${accent}" stroke-opacity="0.25"/>`,
          `<rect x="650" y="${150 + i * 48}" width="${w}" height="22" fill="${accent}" fill-opacity="0.65"/>`,
        );
      }
      return rects.join('');
    }
    case 'circuit':
      return `
        <path d="M650 180 H820 L860 220 H1080 M650 320 H780 L840 260 H1050 M650 450 H890 L940 390 H1090" fill="none" stroke="${accent}" stroke-width="2.5" stroke-opacity="0.7"/>
        <circle cx="820" cy="180" r="8" fill="${accent}"/><circle cx="840" cy="260" r="8" fill="${accent}"/><circle cx="940" cy="390" r="8" fill="${accent}"/>
        <rect x="780" y="290" width="90" height="90" fill="#0c0d14" stroke="${accent}" stroke-width="2.5"/>
      `;
    case 'shield':
      return `
        <polygon points="880,120 1040,175 1020,380 880,520 740,380 720,175" fill="#0c0d14" stroke="${accent}" stroke-width="3" stroke-opacity="0.85"/>
        <polygon points="880,165 995,205 980,355 880,465 780,355 765,205" fill="${accent}" fill-opacity="0.14" stroke="${accent}" stroke-width="1.5"/>
        <circle cx="880" cy="300" r="24" fill="${accent}" fill-opacity="0.8"/>
      `;
  }
}

function buildCoverSvg(spec: ProjectMediaSpec): string {
  const seed = spec.slug.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const stackChips = spec.stack
    .slice(0, 4)
    .map((item, idx) => {
      const y = 440 + Math.floor(idx / 2) * 44;
      const x = 72 + (idx % 2) * 230;
      return `
        <rect x="${x}" y="${y}" width="212" height="32" fill="#141622" stroke="${spec.accentHex}" stroke-opacity="0.55" stroke-width="1.5"/>
        <text x="${x + 14}" y="${y + 21}" fill="#f3f5f8" font-family="monospace" font-size="14">${escapeXml(item.slice(0, 20))}</text>
      `;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#05060a"/>
        <stop offset="100%" stop-color="#110a12"/>
      </linearGradient>
      <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
        <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#ffffff" stroke-opacity="0.05" stroke-width="1"/>
      </pattern>
    </defs>
    <rect width="1200" height="675" fill="url(#bg)"/>
    <rect width="1200" height="675" fill="url(#grid)"/>
    <polygon points="48,36 1164,36 1164,615 1140,639 36,639 36,60" fill="none" stroke="${spec.accentHex}" stroke-opacity="0.45" stroke-width="2"/>
    <path d="M36 90 L36 36 L90 36 M1110 36 L1164 36 L1164 90 M36 585 L36 639 L90 639 M1110 639 L1164 639 L1164 585" fill="none" stroke="${spec.accentHex}" stroke-width="4"/>

    ${renderMotifSvg(spec.motif, spec.accentHex, seed)}

    <rect x="72" y="96" width="142" height="30" fill="${spec.accentHex}"/>
    <text x="86" y="116" fill="#05060a" font-family="monospace" font-size="15" font-weight="bold">${spec.tier} // S0${spec.semester}</text>

    <text x="72" y="176" fill="${spec.accentHex}" font-family="monospace" font-size="18" letter-spacing="3">${escapeXml(spec.codename)}</text>
    <text x="72" y="254" fill="#f3f5f8" font-family="sans-serif" font-size="48" font-weight="bold">${escapeXml(spec.title.slice(0, 26))}</text>
    <line x1="72" y1="292" x2="540" y2="292" stroke="${spec.accentHex}" stroke-opacity="0.65" stroke-width="2"/>
    <text x="72" y="338" fill="#9aa3b2" font-family="monospace" font-size="18">GENERATED BLUEPRINT // AKIRA//DR</text>

    ${stackChips}
  </svg>`;
}

async function main(): Promise<void> {
  const mediaRoot = path.join(process.cwd(), 'public', 'media', 'projects');
  const rawManifestPath = path.join(process.cwd(), 'content', '_raw', 'media-manifest.json');
  fs.mkdirSync(mediaRoot, { recursive: true });
  fs.mkdirSync(path.dirname(rawManifestPath), { recursive: true });

  const manifest: Record<string, GeneratedMediaEntry> = {};

  for (const spec of PROJECT_MEDIA_SPECS) {
    const outDir = path.join(mediaRoot, spec.slug);
    fs.mkdirSync(outDir, { recursive: true });

    const svgBuffer = Buffer.from(buildCoverSvg(spec));
    await sharp(svgBuffer).resize(1200, 675).webp({ quality: 84 }).toFile(path.join(outDir, 'cover.webp'));
    await sharp(svgBuffer).resize(1200, 675).avif({ quality: 56 }).toFile(path.join(outDir, 'cover.avif'));
    await sharp(svgBuffer).resize(640, 360).webp({ quality: 80 }).toFile(path.join(outDir, 'cover-sm.webp'));

    const blurBuf = await sharp(svgBuffer).resize(24, 14).webp({ quality: 40 }).toBuffer();
    const blurDataUrl = `data:image/webp;base64,${blurBuf.toString('base64')}`;

    const gallery: GeneratedMediaEntry['gallery'] = [];
    if (spec.approvedScreenshots) {
      for (let i = 0; i < spec.approvedScreenshots.length; i++) {
        const shot = spec.approvedScreenshots[i]!;
        if (!fs.existsSync(shot.sourcePath)) continue;
        const name = `gallery-0${i + 1}`;
        await sharp(shot.sourcePath)
          .resize(960, 960, { fit: 'inside', withoutEnlargement: true })
          .webp({ quality: 84 })
          .toFile(path.join(outDir, `${name}.webp`));
        await sharp(shot.sourcePath)
          .resize(960, 960, { fit: 'inside', withoutEnlargement: true })
          .avif({ quality: 56 })
          .toFile(path.join(outDir, `${name}.avif`));
        const gBlur = await sharp(shot.sourcePath).resize(24, 24, { fit: 'inside' }).webp({ quality: 40 }).toBuffer();

        gallery.push({
          src: `/media/projects/${spec.slug}/${name}.webp`,
          avif: `/media/projects/${spec.slug}/${name}.avif`,
          alt: shot.alt,
          blurDataUrl: `data:image/webp;base64,${gBlur.toString('base64')}`,
        });
      }
    }

    manifest[spec.slug] = {
      cover: `/media/projects/${spec.slug}/cover.webp`,
      coverAvif: `/media/projects/${spec.slug}/cover.avif`,
      coverSm: `/media/projects/${spec.slug}/cover-sm.webp`,
      blurDataUrl,
      gallery,
    };
  }

  fs.writeFileSync(rawManifestPath, JSON.stringify(manifest, null, 2), 'utf8');
  console.log(`Generated & optimized media for ${PROJECT_MEDIA_SPECS.length} projects -> public/media/projects/`);
}

main().catch((err) => {
  console.error('Media generation failed:', err);
  process.exit(1);
});
