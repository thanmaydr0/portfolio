import type { Metadata, Viewport } from 'next';
import { Chakra_Petch, JetBrains_Mono } from 'next/font/google';
import type { ReactNode } from 'react';
import {
  loadAchievements,
  loadGithubStats,
  loadProfile,
  loadProjects,
  loadSemesters,
} from '@/content/loaders';
import { resolveSiteUrl } from '@/lib/siteConfig';
import { buildPersonJsonLd } from '@/lib/structuredData';
import { AnalyticsBridge } from '@/features/analytics/AnalyticsBridge';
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

export const viewport: Viewport = {
  themeColor: '#ff2a4b',
  colorScheme: 'dark',
};

const siteTitle = `${profile.identity.displayName} // ${profile.identity.alias}`;

export const metadata: Metadata = {
  metadataBase: resolveSiteUrl(profile),
  title: {
    default: siteTitle,
    template: `%s | ${profile.identity.alias}`,
  },
  description: profile.identity.oneLineBio,
  keywords: [
    profile.identity.displayName,
    profile.identity.alias,
    ...profile.purpose.targetRoles,
    ...profile.skills.languages,
  ],
  authors: [{ name: profile.identity.displayName }],
  creator: profile.identity.displayName,
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: '/',
    siteName: siteTitle,
    title: siteTitle,
    description: profile.identity.bio,
  },
  twitter: {
    card: 'summary_large_image',
    title: siteTitle,
    description: profile.identity.oneLineBio,
  },
  robots: {
    index: true,
    follow: true,
  },
};

const personJsonLd = buildPersonJsonLd(profile);

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      data-theme={profile.design.defaultTheme}
      className={`${chakraPetch.variable} ${jetbrainsMono.variable}`}
    >
      <body className="flex min-h-dvh flex-col antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <AnalyticsBridge />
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
