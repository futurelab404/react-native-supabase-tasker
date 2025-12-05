/**
 * FieldFlow Design System Colors
 * Based on PRD specifications for FieldFlow mobile app
 */

// FieldFlow brand colors
const DEEP_NAVY = '#0c1e3e';
const VIBRANT_TEAL = '#2ed4a9';
const CARD_BACKGROUND = 'rgba(255,255,255,0.08)';
const WHITE = '#ffffff';
const LIGHT_GRAY = '#f5f5f5';
const DARK_GRAY = '#333333';
const ERROR_RED = '#ff4757';
const SUCCESS_GREEN = '#2ed4a9';
const WARNING_YELLOW = '#ffa502';

export const Colors = {
  // Light theme
  light: {
    primary: DEEP_NAVY,
    accent: VIBRANT_TEAL,
    background: WHITE,
    cardBackground: LIGHT_GRAY,
    text: DEEP_NAVY,
    textSecondary: DARK_GRAY,
    textLight: WHITE,
    border: '#e0e0e0',
    error: ERROR_RED,
    success: SUCCESS_GREEN,
    warning: WARNING_YELLOW,
    tint: VIBRANT_TEAL,
    icon: DARK_GRAY,
    tabIconDefault: '#999999',
    tabIconSelected: VIBRANT_TEAL,
    shadow: 'rgba(0, 0, 0, 0.1)',
  },
  // Dark theme
  dark: {
    primary: DEEP_NAVY,
    accent: VIBRANT_TEAL,
    background: DEEP_NAVY,
    cardBackground: CARD_BACKGROUND,
    text: WHITE,
    textSecondary: '#cccccc',
    textLight: WHITE,
    border: 'rgba(255, 255, 255, 0.1)',
    error: ERROR_RED,
    success: SUCCESS_GREEN,
    warning: WARNING_YELLOW,
    tint: VIBRANT_TEAL,
    icon: '#cccccc',
    tabIconDefault: '#888888',
    tabIconSelected: VIBRANT_TEAL,
    shadow: 'rgba(0, 0, 0, 0.3)',
  },
};

// Task status colors
export const TaskStatusColors = {
  todo: '#999999',
  in_progress: VIBRANT_TEAL,
  completed: SUCCESS_GREEN,
};

// Common spacing values
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

// Common border radius values
export const BorderRadius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  round: 50,
};
