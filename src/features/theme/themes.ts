export type ThemeId = 'RED-SHIFT' | 'NEON-DUSK' | 'AMBER-RAIN' | 'TOXIC-GRID';

export interface ThemeMeta {
  id: ThemeId;
  label: string;
  codename: string;
  description: string;
  primaryHex: string;
  secondaryHex: string;
}

export const DEFAULT_THEME: ThemeId = 'RED-SHIFT';

export const THEMES: ThemeMeta[] = [
  {
    id: 'RED-SHIFT',
    label: 'Red Shift',
    codename: 'AKIRA // CRIMSON',
    description: 'Neo-Tokyo tail-light crimson and amber flare on obsidian.',
    primaryHex: '#ff2a4b',
    secondaryHex: '#ff7a1a',
  },
  {
    id: 'NEON-DUSK',
    label: 'Neon Dusk',
    codename: 'NIGHTCITY // CYAN',
    description: 'Electric cyan and hyper-magenta telemetry.',
    primaryHex: '#00f0ff',
    secondaryHex: '#ff2bd6',
  },
  {
    id: 'AMBER-RAIN',
    label: 'Amber Rain',
    codename: 'OFFWORLD // GOLD',
    description: 'Warm tungsten amber and sodium-vapor gold.',
    primaryHex: '#ffb000',
    secondaryHex: '#ff5500',
  },
  {
    id: 'TOXIC-GRID',
    label: 'Toxic Grid',
    codename: 'MAINFRAME // ACID',
    description: 'Phosphor acid green and terminal emerald.',
    primaryHex: '#39ff14',
    secondaryHex: '#00e5a3',
  },
];

export function isThemeId(value: string | null | undefined): value is ThemeId {
  return THEMES.some((t) => t.id === value);
}
