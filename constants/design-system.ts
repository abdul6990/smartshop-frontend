/**
 * SmartShop AI — Premium Design System
 * Tokens for colors, typography, spacing, shadows, and animations.
 */
import { Dimensions } from 'react-native';

export const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

/* ─────────────────────── COLORS ─────────────────────── */
export const COLORS = {
  // Backgrounds
  bg:           '#06060B',
  bgCard:       '#0F0F1A',
  bgElevated:   '#161625',
  bgGlass:      'rgba(255, 255, 255, 0.06)',
  bgGlassMed:   'rgba(255, 255, 255, 0.10)',

  // Primary Gradients
  // gradientPrimary, gradientSuccess and gradientCool sit behind white button text,
  // so both ends stay dark enough for it (at least 4.5:1).
  gradientPrimary:  ['#7C3AED', '#2563EB'] as const,
  gradientAccent:   ['#EC4899', '#8B5CF6'] as const,
  gradientSuccess:  ['#047857', '#0E7490'] as const,
  gradientWarning:  ['#F59E0B', '#EF4444'] as const,
  gradientCool:     ['#0E7490', '#1D4ED8'] as const,
  gradientHot:      ['#F43F5E', '#EC4899'] as const,

  // Text
  textPrimary:   '#F8FAFC',
  textSecondary: '#94A3B8',
  textMuted:     '#475569',
  textAccent:    '#A78BFA',

  // Semantic
  success:       '#10B981',
  successGlow:   '#10B98140',
  warning:       '#F59E0B',
  warningGlow:   '#F59E0B40',
  error:         '#EF4444',
  errorGlow:     '#EF444440',
  info:          '#3B82F6',
  // Bright cyan for icons and glows on dark cards (the first colour of gradientCool before it was darkened)
  cyan:          '#06B6D4',

  // Deal Signals
  genuineBargain:  '#10B981',
  fakeDiscount:    '#F59E0B',
  normalPrice:     '#6366F1',

  // Borders & Glass
  glassBorder:     'rgba(255, 255, 255, 0.08)',
  glassHighlight:  'rgba(255, 255, 255, 0.12)',
  divider:         'rgba(255, 255, 255, 0.06)',

  // Rank colours
  gold:   '#FFD700',
  silver: '#C0C0C0',
  bronze: '#CD7F32',
};

/* ─────────────────────── TYPOGRAPHY ─────────────────────── */
export const FONTS = {
  h1:        { fontFamily: 'SpaceGrotesk_700Bold',     fontSize: 32, lineHeight: 40 },
  h2:        { fontFamily: 'SpaceGrotesk_700Bold',     fontSize: 24, lineHeight: 32 },
  h3:        { fontFamily: 'SpaceGrotesk_600SemiBold', fontSize: 20, lineHeight: 28 },
  body:      { fontFamily: 'Inter_400Regular',         fontSize: 16, lineHeight: 24 },
  bodySmall: { fontFamily: 'Inter_400Regular',         fontSize: 14, lineHeight: 20 },
  caption:   { fontFamily: 'Inter_500Medium',          fontSize: 12, lineHeight: 16 },
  price:     { fontFamily: 'SpaceGrotesk_700Bold',     fontSize: 28, lineHeight: 36 },
  priceSm:   { fontFamily: 'SpaceGrotesk_600SemiBold', fontSize: 18, lineHeight: 24 },
  badge:     { fontFamily: 'Inter_600SemiBold',        fontSize: 11, lineHeight: 14, letterSpacing: 0.5 },
  button:    { fontFamily: 'Inter_600SemiBold',        fontSize: 16, lineHeight: 20 },
} as const;

/* ─────────────────────── SPACING ─────────────────────── */
export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

/* Keeps content readable on computer screens; phones are narrower than this. */
export const PAGE_WIDTH = { width: '100%', maxWidth: 880, alignSelf: 'center' } as const;

/* ─────────────────────── RADIUS ─────────────────────── */
export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  pill: 100,
  full: 999,
} as const;

/* ─────────────────────── SHADOWS ─────────────────────── */
export const SHADOWS = {
  card: {
    shadowColor: '#7C3AED',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  glow: (color: string, intensity = 0.4) => ({
    shadowColor: color,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: intensity,
    shadowRadius: 20,
    elevation: 12,
  }),
  neon: (color: string) => ({
    shadowColor: color,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 30,
    elevation: 16,
  }),
};

/* ─────────────────────── ANIMATION PRESETS ─────────────────────── */
export const ANIM = {
  springConfig: { damping: 15, stiffness: 150, mass: 1 },
  durationFast: 200,
  durationMed:  400,
  durationSlow: 800,
  staggerDelay: 80,
};

/* ─────────────────────── RANK COLORS ─────────────────────── */
export const getRankColor = (index: number): string => {
  const colors = [COLORS.gold, COLORS.silver, COLORS.bronze, '#7C3AED', '#06B6D4'];
  return colors[index] ?? '#7C3AED';
};
