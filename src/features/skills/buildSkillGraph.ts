import type { Profile, ProjectFrontmatter, Semester, SkillLevel } from '@/content/schemas';
import type { ProjectFilterState } from '@/features/projects/filterProjects';

export type SkillClusterId =
  | 'frontend'
  | 'backend'
  | 'cloud'
  | 'databases'
  | 'aiml'
  | 'languages'
  | 'security';

export interface SkillClusterMeta {
  id: SkillClusterId;
  label: string;
  color: string;
  levelLabel: SkillLevel;
}

export const SKILL_CLUSTERS: Record<SkillClusterId, SkillClusterMeta> = {
  frontend: { id: 'frontend', label: 'Frontend', color: '#ff2a4b', levelLabel: 'Strong' },
  backend: { id: 'backend', label: 'Backend', color: '#ff7a1a', levelLabel: 'Strong' },
  cloud: { id: 'cloud', label: 'Cloud & Infra', color: '#00e5ff', levelLabel: 'Strong' },
  aiml: { id: 'aiml', label: 'AI / ML', color: '#a855f7', levelLabel: 'Comfortable' },
  databases: { id: 'databases', label: 'Databases', color: '#22c55e', levelLabel: 'Comfortable' },
  languages: { id: 'languages', label: 'Core Languages', color: '#eab308', levelLabel: 'Comfortable' },
  security: { id: 'security', label: 'Learning', color: '#38bdf8', levelLabel: 'Learning' },
};

export interface SkillProjectRef {
  slug: string;
  title: string;
  codename: string;
  tier: ProjectFrontmatter['tier'];
}

export interface SkillLabRef {
  title: string;
  semesterCode: string;
  repo: string | null;
}

export interface SkillGraphNode {
  id: string;
  label: string;
  cluster: SkillClusterId;
  level: SkillLevel;
  levelBasis: string;
  radius: number;
  projects: SkillProjectRef[];
  labs: SkillLabRef[];
  filterTarget: Partial<ProjectFilterState> | null;
}

export interface SkillGraphEdge {
  id: string;
  sourceId: string;
  targetId: string;
  weight: number;
  sharedSlugs: string[];
}

export interface SkillGraphData {
  nodes: SkillGraphNode[];
  edges: SkillGraphEdge[];
}

interface SkillDefinition {
  id: string;
  label: string;
  cluster: SkillClusterId;
  explicitLanguage?: string;
  isLearning?: boolean;
  matchStack: string[];
  matchDomains?: string[];
  labStackMatch?: string[];
  filterTarget: Partial<ProjectFilterState> | null;
}

const SKILL_DEFINITIONS: SkillDefinition[] = [
  // Frontend (categoryLevel: Strong)
  {
    id: 'react',
    label: 'React',
    cluster: 'frontend',
    matchStack: ['React', 'React 18'],
    filterTarget: { tech: 'React' },
  },
  {
    id: 'typescript',
    label: 'TypeScript',
    cluster: 'frontend',
    matchStack: ['TypeScript'],
    filterTarget: { tech: 'TypeScript' },
  },
  {
    id: 'tailwind',
    label: 'Tailwind CSS',
    cluster: 'frontend',
    matchStack: ['Tailwind CSS'],
    filterTarget: { tech: 'Tailwind CSS' },
  },
  {
    id: 'expo-rn',
    label: 'React Native / Expo',
    cluster: 'frontend',
    matchStack: ['React Native', 'Expo', 'React Native / Expo', 'Expo SDK 57', 'Expo SDK 58'],
    filterTarget: { domain: 'App Development' },
  },
  {
    id: 'javascript',
    label: 'JavaScript',
    cluster: 'frontend',
    matchStack: ['JavaScript'],
    filterTarget: { tech: 'JavaScript' },
  },

  // Backend (categoryLevel: Strong)
  {
    id: 'fastapi',
    label: 'FastAPI',
    cluster: 'backend',
    matchStack: ['FastAPI'],
    filterTarget: { tech: 'FastAPI' },
  },
  {
    id: 'express',
    label: 'Express',
    cluster: 'backend',
    matchStack: ['Express'],
    filterTarget: { tech: 'Express' },
  },
  {
    id: 'nodejs',
    label: 'Node.js',
    cluster: 'backend',
    matchStack: ['Node.js'],
    filterTarget: { tech: 'Node.js' },
  },
  {
    id: 'realtime',
    label: 'Socket.IO / WebRTC',
    cluster: 'backend',
    matchStack: ['Socket.IO', 'WebRTC'],
    filterTarget: { query: 'WebRTC' },
  },

  // Cloud (categoryLevel: Strong)
  {
    id: 'supabase',
    label: 'Supabase',
    cluster: 'cloud',
    matchStack: ['Supabase', 'Supabase RLS'],
    filterTarget: { tech: 'Supabase' },
  },
  {
    id: 'docker',
    label: 'Docker',
    cluster: 'cloud',
    matchStack: ['Docker'],
    filterTarget: { tech: 'Docker' },
  },

  // Databases (categoryLevel: Comfortable)
  {
    id: 'sql',
    label: 'SQL / SQLite',
    cluster: 'databases',
    matchStack: ['SQL', 'SQLite'],
    filterTarget: { tech: 'SQL' },
  },

  // AI / ML (categoryLevel: Comfortable)
  {
    id: 'scikit-learn',
    label: 'scikit-learn',
    cluster: 'aiml',
    matchStack: ['scikit-learn'],
    filterTarget: { tech: 'scikit-learn' },
  },
  {
    id: 'pytorch-cv',
    label: 'PyTorch / OpenCV',
    cluster: 'aiml',
    matchStack: ['PyTorch', 'OpenCV'],
    filterTarget: { tech: 'PyTorch' },
  },
  {
    id: 'pandas-numpy',
    label: 'Pandas / NumPy',
    cluster: 'aiml',
    matchStack: ['Pandas', 'NumPy'],
    filterTarget: { tech: 'Pandas' },
  },
  {
    id: 'llm-speech',
    label: 'LLM & Speech APIs',
    cluster: 'aiml',
    matchStack: ['Gemini', 'OpenAI API', 'OpenAI SSE', 'ElevenLabs', 'ElevenLabs STT', 'ElevenLabs Scribe v2'],
    filterTarget: { domain: 'AI/ML' },
  },

  // Core Languages (explicit items in profile.json -> Comfortable)
  {
    id: 'python',
    label: 'Python',
    cluster: 'languages',
    explicitLanguage: 'Python',
    matchStack: ['Python'],
    labStackMatch: ['Python'],
    filterTarget: { tech: 'Python' },
  },
  {
    id: 'cpp',
    label: 'C++',
    cluster: 'languages',
    explicitLanguage: 'C++',
    matchStack: ['C++'],
    labStackMatch: ['C++'],
    filterTarget: null,
  },
  {
    id: 'java',
    label: 'Java',
    cluster: 'languages',
    explicitLanguage: 'Java',
    matchStack: ['Java'],
    labStackMatch: ['Java'],
    filterTarget: null,
  },
  {
    id: 'c-lang',
    label: 'C',
    cluster: 'languages',
    explicitLanguage: 'C',
    matchStack: ['C'],
    labStackMatch: ['C'],
    filterTarget: null,
  },

  // Currently Learning (profile.skills.currentlyLearning -> Learning)
  {
    id: 'cybersecurity',
    label: 'Cybersecurity',
    cluster: 'security',
    isLearning: true,
    matchStack: ['Web Crypto SHA-256'],
    matchDomains: ['Cybersecurity'],
    filterTarget: { domain: 'Cybersecurity' },
  },
];

const RADIUS_BY_LEVEL: Record<SkillLevel, number> = {
  Learning: 15,
  Comfortable: 21,
  Strong: 27,
};

function resolveHonestLevel(def: SkillDefinition, profile: Profile): {
  level: SkillLevel;
  basis: string;
} {
  if (def.isLearning) {
    return { level: 'Learning', basis: 'profile.skills.currentlyLearning' };
  }
  if (def.explicitLanguage) {
    const item = profile.skills.items.find(
      (s) => s.name.toLowerCase() === def.explicitLanguage?.toLowerCase(),
    );
    const level = item?.level ?? 'Comfortable';
    return { level, basis: `profile.skills.items (${def.explicitLanguage})` };
  }

  const cat = def.cluster;
  if (cat === 'frontend' || cat === 'backend' || cat === 'cloud' || cat === 'databases' || cat === 'aiml') {
    const level = profile.skills.categoryLevels[cat];
    return { level, basis: `profile.skills.categoryLevels.${cat}` };
  }

  return { level: 'Learning', basis: 'Coursework / in progress' };
}

export function buildSkillGraph(input: {
  profile: Profile;
  projects: ProjectFrontmatter[];
  semesters: Semester[];
}): SkillGraphData {
  const { profile, projects, semesters } = input;

  const nodes: SkillGraphNode[] = SKILL_DEFINITIONS.map((def) => {
    const { level, basis } = resolveHonestLevel(def, profile);

    const matchedProjects: SkillProjectRef[] = projects
      .filter((p) => {
        const stackHit = def.matchStack.some((token) => p.stack.includes(token));
        const domainHit = def.matchDomains
          ? def.matchDomains.some((dom) => p.domains.includes(dom))
          : false;
        return stackHit || domainHit;
      })
      .map((p) => ({
        slug: p.slug,
        title: p.title,
        codename: p.codename,
        tier: p.tier,
      }));

    const labs: SkillLabRef[] = [];
    if (def.labStackMatch) {
      for (const sem of semesters) {
        for (const lab of sem.labs) {
          if (def.labStackMatch.some((t) => lab.stack.includes(t))) {
            labs.push({
              title: lab.title,
              semesterCode: sem.code,
              repo: lab.repo ?? null,
            });
          }
        }
      }
    }

    return {
      id: def.id,
      label: def.label,
      cluster: def.cluster,
      level,
      levelBasis: basis,
      radius: RADIUS_BY_LEVEL[level],
      projects: matchedProjects,
      labs,
      filterTarget: def.filterTarget,
    };
  });

  const edges: SkillGraphEdge[] = [];
  for (let i = 0; i < nodes.length; i++) {
    const a = nodes[i];
    if (!a || a.projects.length === 0) continue;
    const slugsA = new Set(a.projects.map((p) => p.slug));

    for (let j = i + 1; j < nodes.length; j++) {
      const b = nodes[j];
      if (!b || b.projects.length === 0) continue;
      const sharedSlugs = b.projects
        .map((p) => p.slug)
        .filter((slug) => slugsA.has(slug));

      if (sharedSlugs.length > 0) {
        edges.push({
          id: `${a.id}__${b.id}`,
          sourceId: a.id,
          targetId: b.id,
          weight: sharedSlugs.length,
          sharedSlugs,
        });
      }
    }
  }

  return { nodes, edges };
}
