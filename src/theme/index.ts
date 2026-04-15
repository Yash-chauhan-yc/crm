// src/theme/index.js

export const Colors = {
  // Primary Brand
  primary: '#1A2B5F',        // Deep Navy Blue
  primaryLight: '#2D44A0',
  primaryDark: '#0D1A3D',

  // Accent
  accent: '#F4A623',         // Golden Amber
  accentLight: '#F7BC5A',
  accentDark: '#D4891A',

  // Gradient Stops
  gradientStart: '#0D1A3D',
  gradientMid: '#1A2B5F',
  gradientEnd: '#2D44A0',

  // Neutrals
  white: '#FFFFFF',
  offWhite: '#F8F9FC',
  lightGray: '#E8ECF4',
  midGray: '#9BA3BC',
  darkGray: '#4A5276',
  charcoal: '#1C2035',

  // Status
  success: '#27AE60',
  error: '#E74C3C',
  warning: '#F39C12',
  info: '#2980B9',

  // Transparent overlays
  overlayLight: 'rgba(255,255,255,0.1)',
  overlayDark: 'rgba(13,26,61,0.6)',

  // Text
  textPrimary: '#1C2035',
  textSecondary: '#6B7299',
  textMuted: '#9BA3BC',
  textWhite: '#FFFFFF',
  textWhiteMuted: 'rgba(255,255,255,0.7)',
};

export const Typography = {
  // Font Families
  fontBold: 'System',
  fontSemiBold: 'System',
  fontRegular: 'System',
  fontLight: 'System',

  // Sizes
  size10: 10,
  size12: 12,
  size13: 13,
  size14: 14,
  size16: 16,
  size18: 18,
  size20: 20,
  size22: 22,
  size24: 24,
  size28: 28,
  size32: 32,
  size36: 36,
  size42: 42,

  // Line Heights
  lineHeight16: 16,
  lineHeight20: 20,
  lineHeight24: 24,
  lineHeight28: 28,
  lineHeight32: 32,
  lineHeight36: 36,
  lineHeight44: 44,
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  xxxl: 64,
};

export const BorderRadius = {
  sm: 6,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  full: 999,
};

export const Shadows = {
  small: {
    shadowColor: '#1A2B5F',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  medium: {
    shadowColor: '#1A2B5F',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  large: {
    shadowColor: '#0D1A3D',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 12,
  },
  accent: {
    shadowColor: '#F4A623',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
};

export default {
  Colors,
  Typography,
  Spacing,
  BorderRadius,
  Shadows,
};