import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#11181C',
    background: '#FFFFFF',
    backgroundElement: '#F1F3F5',
    backgroundSelected: '#E3E6EA',
    textSecondary: '#5F6670',
    border: '#DDE1E6',
    accent: '#E8590C',
    accentText: '#FFFFFF',
    success: '#2B8A3E',
    danger: '#C92A2A',
  },
  dark: {
    text: '#F1F3F5',
    background: '#0B0D0F',
    backgroundElement: '#1A1D21',
    backgroundSelected: '#2A2E33',
    textSecondary: '#A6ADB5',
    border: '#2E3237',
    accent: '#FF7A2F',
    accentText: '#111111',
    success: '#51CF66',
    danger: '#FF6B6B',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: { sans: 'system-ui', serif: 'ui-serif', rounded: 'ui-rounded', mono: 'ui-monospace' },
  default: { sans: 'normal', serif: 'serif', rounded: 'normal', mono: 'monospace' },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const Radius = { sm: 8, md: 12, lg: 16, pill: 999 } as const;

export const MaxContentWidth = 800;
