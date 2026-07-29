/**
 * LensCraft Design System — React Native
 * Mirrors the web CSS custom properties as typed TS constants.
 * Single source of truth for all visual decisions.
 */

export const Colors = {
  // Dark ink palette
  ink:        '#0d0d14',
  inkSoft:    '#1a1a2e',
  inkMuted:   '#2a2a42',

  // Parchment
  parchment:      '#f2ead8',
  parchmentSoft:  '#e8d9bc',
  parchmentDim:   '#d4c4a0',

  // Gold accent
  gold:       '#c9a96e',
  goldBright: '#e2c078',
  goldDim:    '#9a7a4a',

  // Semantic
  sage:    '#7a9e8e',
  sageDim: '#5a7e6e',
  error:   '#c45c5c',
  success: '#5a9e7a',
  warning: '#c4945c',

  // Utility
  transparent: 'transparent',
  white:  '#ffffff',
  black:  '#000000',
  overlay: 'rgba(13,13,20,0.75)',
} as const;

export const Typography = {
  // Font families
  display: 'Georgia',         // Cormorant substitute (native)
  body:    'System',          // DM Sans substitute
  mono:    'Courier New',     // DM Mono substitute

  // Font sizes
  xs:   11,
  sm:   13,
  base: 15,
  md:   17,
  lg:   20,
  xl:   24,
  '2xl': 30,
  '3xl': 38,
  '4xl': 48,

  // Line heights
  tight:   1.1,
  snug:    1.3,
  normal:  1.5,
  relaxed: 1.7,

  // Letter spacing
  tight_ls:  -0.3,
  normal_ls:  0,
  wide_ls:    0.5,
  wider_ls:   1.0,
  widest_ls:  1.5,
} as const;

export const Spacing = {
  px:  1,
  '0': 0,
  '1': 4,
  '2': 8,
  '3': 12,
  '4': 16,
  '5': 20,
  '6': 24,
  '8': 32,
  '10': 40,
  '12': 48,
  '16': 64,
  '20': 80,
  '24': 96,
} as const;

export const Radii = {
  sm:   4,
  md:   8,
  lg:   16,
  xl:   24,
  full: 9999,
} as const;

export const Shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.4,
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 6,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.6,
    shadowRadius: 24,
    elevation: 12,
  },
  gold: {
    shadowColor: '#c9a96e',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 4,
  },
} as const;

export const Animations = {
  fast:   150,
  base:   250,
  slow:   400,
} as const;

// Convenience object — use like: theme.colors.gold
const theme = { Colors, Typography, Spacing, Radii, Shadows, Animations };
export default theme;
