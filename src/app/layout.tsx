import type { Metadata } from 'next';
import { Chakra_Petch, JetBrains_Mono } from 'next/font/google';
import type { ReactNode } from 'react';
import {
  loadAchievements,
  loadGithubStats,
  loadProfile,
  loadProjects,
  loadSemesters,
} from '@/content/loaders';
import { computeSiteStats } from '@/features/stats/computeSiteStats';
import { buildSkillGraph } from '@/features/skills/buildSkillGraph';
import { ThemeSync } from '@/features/theme/ThemeProvider';
import { ThemeWipeOverlay } from '@/features/theme/ThemeWipeOverlay';
import { SoundBridge } from '@/features/sound/SoundBridge';
import { CommandPalette } from '@/features/palette/CommandPalette';
import { TerminalOverlay } from '@/features/terminal/TerminalOverlay';
import type { TerminalContextData } from '@/features/terminal/virtualFs';
import { KonamiAndIdleManager } from '@/features/easter/KonamiAndIdleManager';
import { PerformanceManager } from '@/features/perf/PerformanceManager';
import { SmoothScrollProvider } from '@/features/motion/SmoothScrollProvider';
import { BootSequence } from '@/features/boot/BootSequence';
import { Header } from '@/components/hud/Header';
import { Footer } from '@/components/hud/Footer';
import { RouteTransition } from '@/components/hud/RouteTransition';
import { ScrollProgress } from '@/components/hud/ScrollProgress';
import { ViewportHud } from '@/components/hud/ViewportHud';
import { ViewportHudFrame } from '@/components/hud/ViewportHudFrame';
import {
  ClickPulse,
  CustomCursor,
  NoiseOverlay,
  ScanlinesOverlay,
  Vignette,
} from '@/components/fx';
import '@/styles/globals.css';

const chakraPetch = Chakra_Petch({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-chakra-petch',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jetbrains-mono',
  display: 'swap',
});

const profile = loadProfile();
const loadedProjects = loadProjects();
const projectFrontmatters = loadedProjects.map((p) => p.frontmatter);
const githubStats = loadGithubStats();
const semesters = loadSemesters();
const achievements = loadAchievements();
const siteStats = computeSiteStats({
  profile,
  projects: projectFrontmatters,
  githubStats,
  semesters,
});
const skillGraph = buildSkillGraph({
  profile,
  projects: projectFrontmatters,
  semesters,
});

const terminalData: TerminalContextData = {
  profile,
  projects: projectFrontmatters,
  githubStats,
  semesters,
  achievements,
  repoCount: siteStats.publicRepoCount,
  languageCount: siteStats.languageCount,
  languagesList: siteStats.languagesList,
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: `${profile.identity.displayName} // ${profile.identity.alias}`,
  description: profile.identity.oneLineBio,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      data-theme={profile.design.defaultTheme}
      className={`${chakraPetch.variable} ${jetbrainsMono.variable}`}
    >
      <body className="flex min-h-dvh flex-col antialiased">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>

        <ThemeSync />
        <ThemeWipeOverlay />
        <SoundBridge />
        <PerformanceManager />
        <BootSequence profile={profile} projectCount={loadedProjects.length} />
        <RouteTransition />
        <CustomCursor />
        <ClickPulse />
        <ScrollProgress />
        <ViewportHudFrame />
        <ScanlinesOverlay />
        <NoiseOverlay />
        <Vignette />

        <SmoothScrollProvider sections={profile.sections}>
          <Header profile={profile} />
          <main id="main-content" className="relative z-10 flex-1">
            {children}
          </main>
          <Footer profile={profile} />
          <ViewportHud profile={profile} />
          <CommandPalette
            profile={profile}
            projects={projectFrontmatters}
            skills={skillGraph.nodes}
          />
          <TerminalOverlay data={terminalData} />
          <KonamiAndIdleManager profile={profile} />
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
