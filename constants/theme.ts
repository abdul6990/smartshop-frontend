/**
 * Modern Gradient & Glass-morphism Theme
 * Vibrant aesthetic with Figma/Stripe style gradients
 */

import { Platform } from 'react-native';

// Primary Gradients
export const GRADIENTS = {
  // Main brand gradient (Purple to Cyan)
  primary: ['#7C3AED', '#06B6D4'],
  // Secondary gradient (Pink to Purple)
  secondary: ['#EC4899', '#8B5CF6'],
  // Accent gradient (Cyan to Teal)
  accent: ['#06B6D4', '#14B8A6'],
  // Success gradient (Green to Teal)
  success: ['#10B981', '#14B8A6'],
  // Warning gradient (Amber to Orange)
  warning: ['#F59E0B', '#F97316'],
  // Error gradient (Red to Pink)
  error: ['#EF4444', '#EC4899'],
};

// Glass-morphism Colors
export const COLORS = {
  // Background
  background: '#0A0A0F',
  backgroundSecondary: '#151521',
  backgroundTertiary: '#1F1F2E',
  
  // Glass effects
  glassLight: 'rgba(255, 255, 255, 0.1)',
  glassMedium: 'rgba(255, 255, 255, 0.15)',
  glassDark: 'rgba(0, 0, 0, 0.2)',
  
  // Text
  text: '#F8FAFC',
  textSecondary: '#CBD5E1',
  textMuted: '#94A3B8',
  textInverse: '#0A0A0F',
  
  // Vibrant Accents
  purple: '#7C3AED',
  cyan: '#06B6D4',
  pink: '#EC4899',
  teal: '#14B8A6',
  amber: '#F59E0B',
  green: '#10B981',
  blue: '#2563EB',
  red: '#EF4444',
  
  // Semantic colors
  success: '#10B981',
  warning: '#F59E0B',
  error: '#EF4444',
  info: '#06B6D4',
  
  // Borders
  border: 'rgba(148, 163, 184, 0.2)',
  borderLight: 'rgba(255, 255, 255, 0.1)',
  
  // Shadows
  shadowColor: 'rgba(0, 0, 0, 0.4)',
};

// Font family
export const FONTS = Platform.select({
  ios: {
    regular: 'system-ui',
    medium: 'system-ui',
    bold: 'system-ui',
    mono: 'ui-monospace',
  },
  default: {
    regular: 'Roboto',
    medium: 'Roboto',
    bold: 'Roboto',
    mono: 'Roboto',
  } as any,
  web: {
    regular: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    medium: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    bold: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    mono: "'Courier New', monospace",
  } as any,
}) || { regular: 'Roboto', medium: 'Roboto', bold: 'Roboto', mono: 'Roboto' };

// Font sizes
export const FONT_SIZES = {
  xs: 10,
  sm: 12,
  base: 14,
  lg: 16,
  xl: 18,
  '2xl': 20,
  '3xl': 24,
  '4xl': 28,
  '5xl': 32,
};

// Spacing
export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  '2xl': 32,
  '3xl': 48,
};

// Border radius
export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  full: 9999,
};

// Opacity
export const OPACITY = {
  disabled: 0.5,
  hover: 0.8,
  focus: 0.9,
};

export const Colors = {
  light: {
    text: '#11181C',
    background: '#fff',
    tint: '#0a7ea4',
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: '#0a7ea4',
  },
  dark: {
    text: '#ECEDEE',
    background: '#151718',
    tint: '#fff',
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: '#fff',
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
