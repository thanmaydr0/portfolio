import type { ThemeId } from '@/features/theme/themes';

export interface CityPalette {
  primary: string;
  secondary: string;
  tertiary: string;
  fog: string;
  skyTop: string;
  skyHorizon: string;
}

export const CITY_PALETTES: Record<ThemeId, CityPalette> = {
  'RED-SHIFT': {
    primary: '#ff2a4b',
    secondary: '#ff7a1a',
    tertiary: '#00e5ff',
    fog: '#09060b',
    skyTop: '#05060a',
    skyHorizon: '#1a0810',
  },
  'NEON-DUSK': {
    primary: '#00f0ff',
    secondary: '#ff2bd6',
    tertiary: '#f5ff00',
    fog: '#070914',
    skyTop: '#05060a',
    skyHorizon: '#100c24',
  },
  'AMBER-RAIN': {
    primary: '#ffb000',
    secondary: '#ff5500',
    tertiary: '#38bdf8',
    fog: '#0b0805',
    skyTop: '#070604',
    skyHorizon: '#1c1207',
  },
  'TOXIC-GRID': {
    primary: '#39ff14',
    secondary: '#00e5a3',
    tertiary: '#d4ff00',
    fog: '#050b07',
    skyTop: '#040805',
    skyHorizon: '#091b0f',
  },
};
