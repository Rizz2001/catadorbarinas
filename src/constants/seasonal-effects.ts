import type {
  SeasonalEffectConfig,
  SeasonalIntensity,
  SeasonalThemeId,
} from '@/types/seasonal';

export type SeasonalShape =
  | 'snowflake'
  | 'confetti'
  | 'autumn_spooky'
  | 'petal'
  | 'heart'
  | 'sparkle';

export interface SeasonalThemePreset {
  id: Exclude<SeasonalThemeId, 'none'>;
  name: string;
  subtitle: string;
  shape: SeasonalShape;
  colors: string[];
  previewBg: string;
  badgeColor: string;
  speedRange: [number, number];
  sizeRange: [number, number];
}

export const DEFAULT_SEASONAL_EFFECT: SeasonalEffectConfig = {
  active: false,
  theme: 'navidad',
  intensity: 'normal',
};

export const SEASONAL_INTENSITY_CONFIG: Record<
  SeasonalIntensity,
  { label: string; description: string; desktopCount: number; mobileCount: number; opacity: number }
> = {
  sutil: {
    label: 'Sutil',
    description: 'Pocas partículas para máxima discreción',
    desktopCount: 24,
    mobileCount: 14,
    opacity: 0.65,
  },
  normal: {
    label: 'Normal',
    description: 'Equilibrio visual ideal sin tapar precios',
    desktopCount: 44,
    mobileCount: 22,
    opacity: 0.8,
  },
  festivo: {
    label: 'Festivo',
    description: 'Mayor presencia para fechas pico',
    desktopCount: 70,
    mobileCount: 34,
    opacity: 0.9,
  },
};

export const SEASONAL_THEMES: SeasonalThemePreset[] = [
  {
    id: 'navidad',
    name: 'Navidad / Nieve',
    subtitle: 'Copos de nieve cristalinos y destellos suaves',
    shape: 'snowflake',
    colors: ['#FFFFFF', '#E0F2FE', '#BAE6FD', '#FDE68A'],
    previewBg: '#0F172A',
    badgeColor: '#38BDF8',
    speedRange: [0.65, 1.55],
    sizeRange: [3.5, 9],
  },
  {
    id: 'carnaval',
    name: 'Carnavales',
    subtitle: 'Confeti multicolor y serpentinas en giro',
    shape: 'confetti',
    colors: ['#F59E0B', '#2563EB', '#EC4899', '#10B981', '#F97316'],
    previewBg: '#0F172A',
    badgeColor: '#EC4899',
    speedRange: [1.0, 2.2],
    sizeRange: [5, 10],
  },
  {
    id: 'halloween',
    name: 'Halloween',
    subtitle: 'Chispas ámbar, hojas otoñales y siluetas',
    shape: 'autumn_spooky',
    colors: ['#F97316', '#A855F7', '#FBBF24', '#EA580C'],
    previewBg: '#160F24',
    badgeColor: '#F97316',
    speedRange: [0.8, 1.8],
    sizeRange: [5, 11],
  },
  {
    id: 'pascua',
    name: 'Pascuas / Primavera',
    subtitle: 'Pétalos pastel cayendo con brisa ligera',
    shape: 'petal',
    colors: ['#F9A8D4', '#A7F3D0', '#FDE68A', '#BFDBFE'],
    previewBg: '#1E293B',
    badgeColor: '#F472B6',
    speedRange: [0.7, 1.5],
    sizeRange: [4.5, 9.5],
  },
  {
    id: 'san_valentin',
    name: 'San Valentín',
    subtitle: 'Corazones delicados y pétalos carmesí',
    shape: 'heart',
    colors: ['#FB7185', '#F43F5E', '#FDA4AF', '#FFFFFF'],
    previewBg: '#271019',
    badgeColor: '#F43F5E',
    speedRange: [0.75, 1.65],
    sizeRange: [5, 10],
  },
  {
    id: 'ano_nuevo',
    name: 'Año Nuevo / Gala',
    subtitle: 'Destellos dorados y confeti Navy & Oro',
    shape: 'sparkle',
    colors: ['#FBBF24', '#FDE68A', '#FFFFFF', '#60A5FA'],
    previewBg: '#090F1D',
    badgeColor: '#F59E0B',
    speedRange: [0.85, 1.9],
    sizeRange: [4, 9.5],
  },
];

export function getSeasonalThemePreset(theme: SeasonalThemeId): SeasonalThemePreset | null {
  if (theme === 'none') return null;
  return SEASONAL_THEMES.find((t) => t.id === theme) ?? SEASONAL_THEMES[0];
}
