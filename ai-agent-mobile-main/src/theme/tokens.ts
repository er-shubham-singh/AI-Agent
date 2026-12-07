/**
 * The colour palette of the web app, converted from its oklch() CSS variables
 * into hex, because React Native has no oklch support.
 *
 * The names are kept identical to the CSS variables so the two code bases stay
 * easy to compare.
 */

export type ThemeColors = {
  background: string;
  foreground: string;
  card: string;
  popover: string;
  primary: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;
  muted: string;
  mutedForeground: string;
  accent: string;
  accentForeground: string;
  destructive: string;
  border: string;
  input: string;
  ring: string;
  brand1: string;
  brand2: string;
  brand3: string;
  brandSoft: string;
  chart1: string;
  chart2: string;
  chart3: string;
  chart4: string;
  chart5: string;
  sidebar: string;
};

export const lightColors: ThemeColors = {
  background: '#fdf7f7',
  foreground: '#1f1415',
  card: '#fffdfd',
  popover: '#fffdfd',
  primary: '#b33b75',
  primaryForeground: '#fefafa',
  secondary: '#f7e9ea',
  secondaryForeground: '#2f1f21',
  muted: '#f6eaeb',
  mutedForeground: '#6b5c5d',
  accent: '#fbe2e5',
  accentForeground: '#6f1f47',
  destructive: '#c90d23',
  border: '#e5d8d8',
  input: '#e3d4d4',
  ring: '#b33b75',
  brand1: '#b33b75',
  brand2: '#d15774',
  brand3: '#df7568',
  brandSoft: '#ffe5e8',
  chart1: '#b33b75',
  chart2: '#db6c64',
  chart3: '#d6963b',
  chart4: '#33724c',
  chart5: '#835198',
  sidebar: '#fbf2f2',
};

export const darkColors: ThemeColors = {
  background: '#140c0d',
  foreground: '#f4ebeb',
  card: '#1f1415',
  popover: '#211516',
  primary: '#ea7ba7',
  primaryForeground: '#150a0b',
  secondary: '#2d1f21',
  secondaryForeground: '#efe7e7',
  muted: '#2a1d1f',
  mutedForeground: '#a69798',
  accent: '#3a2226',
  accentForeground: '#fde0e1',
  destructive: '#ee5958',
  border: '#efe0e11c',
  input: '#efe0e126',
  ring: '#ea7ba7',
  brand1: '#ea7ba7',
  brand2: '#fa8b9a',
  brand3: '#fe9c8c',
  brandSoft: '#321b1f',
  chart1: '#ea7ba7',
  chart2: '#fa9487',
  chart3: '#efb055',
  chart4: '#66a27b',
  chart5: '#b780c8',
  sidebar: '#1a1011',
};

/** The `--radius` of the web app, in the same rem-based scale. */
export const radius = {
  sm: 6,
  md: 8,
  lg: 10,
  xl: 14,
  '2xl': 19,
  '3xl': 23,
  '4xl': 27,
  full: 9999,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  '2xl': 32,
  '3xl': 48,
} as const;

export const fontSize = {
  xs: 11,
  sm: 13,
  base: 15,
  lg: 17,
  xl: 20,
  '2xl': 24,
  '3xl': 30,
  '4xl': 36,
} as const;

export const fontWeight = {
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
} as const;
