export const LIGHT_COLORS = {
  bgApp: '#f8fafc',
  card: '#ffffff',
  cardSubtle: '#f1f5f9',
  accentSoft: '#eff6ff',
  successSoft: '#f0fdf4',
  successBorder: '#dcfce7',
  
  textPrimary: '#0f172a',
  textSecondary: '#64748b',
  textTertiary: '#94a3b8',
  textAccent: '#2563eb',
  textSuccess: '#16a34a',
  
  border: '#e2e8f0',
  borderSubtle: '#f1f5f9',
  checkboxBorder: '#cbd5e1',

  // Status colors
  error: '#ef4444',
  warning: '#f59e0b',
  success: '#16a34a',
};

export const DARK_COLORS: typeof LIGHT_COLORS = {
  bgApp: '#0b0f19',
  card: '#141b2d',
  cardSubtle: '#1e293b',
  accentSoft: '#1e293b',
  successSoft: '#064e3b',
  successBorder: '#065f46',
  
  textPrimary: '#f8fafc',
  textSecondary: '#94a3b8',
  textTertiary: '#64748b',
  textAccent: '#38bdf8',
  textSuccess: '#34d399',
  
  border: '#1e293b',
  borderSubtle: '#172033',
  checkboxBorder: '#475569',

  // Status colors
  error: '#f87171',
  warning: '#fbbf24',
  success: '#34d399',
};

export type ThemeColors = typeof LIGHT_COLORS;

// Backwards-compatible default colors
export const COLORS = LIGHT_COLORS;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
};

export const RADIUS = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 24,
  full: 9999,
};
