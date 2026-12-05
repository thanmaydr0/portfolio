import type { Metadata } from 'next';
import { Chakra_Petch, JetBrains_Mono } from 'next/font/google';
import type { ReactNode } from 'react';
import { loadProfile } from '@/content/loaders';
import { ThemeSync } from '@/features/theme/ThemeProvider';
import { Header } from '@/components/hud/Header';
import { Footer } from '@/components/hud/Footer';
import { ScrollProgress } from '@/components/hud/ScrollProgress';
import { ViewportHudFrame } from '@/components/hud/ViewportHudFrame';
import { NoiseOverlay, ScanlinesOverlay, Vignette } from '@/components/fx';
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

export const metadata: Metadata = {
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
        <ScrollProgress />
        <ViewportHudFrame />
        <ScanlinesOverlay />
        <NoiseOverlay />
        <Vignette />

        <Header profile={profile} />
        <main id="main-content" className="relative z-10 flex-1">
          {children}
        </main>
        <Footer profile={profile} />
      </body>
    </html>
  );
}
