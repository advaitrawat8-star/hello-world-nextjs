/**
 * Crema design system — a warm, dark "third-wave espresso bar" aesthetic.
 * Near-black espresso backgrounds, cream text, and a molten-gold "crema" accent.
 */

export const colors = {
  bg: '#0B0907',
  bgElevated: '#120E0A',
  surface: '#17120E',
  surface2: '#201913',
  surface3: '#2A2118',
  border: 'rgba(245, 239, 231, 0.08)',
  borderStrong: 'rgba(245, 239, 231, 0.16)',

  text: '#F5EFE7',
  textDim: '#B7AB99',
  textFaint: '#7C7264',

  // Crema gold — the signature accent
  crema: '#E7B477',
  cremaBright: '#F4CF98',
  cremaDeep: '#C2814A',

  espresso: '#3A2A1E',
  caramel: '#B5793F',

  success: '#74C79A',
  warn: '#E8B45C',
  danger: '#E2785C',

  // taste spectrum
  sour: '#7FC8E8',
  balanced: '#74C79A',
  bitter: '#E2785C',
};

// gradients are arrays of [start, end]
export const gradients = {
  crema: ['#F4CF98', '#C9803C'] as const,
  cremaSoft: ['rgba(231,180,119,0.18)', 'rgba(201,128,60,0.04)'] as const,
  screen: ['#0B0907', '#0F0B08', '#0B0907'] as const,
  card: ['rgba(255,255,255,0.045)', 'rgba(255,255,255,0.015)'] as const,
  espresso: ['#1A130D', '#0B0907'] as const,
  danger: ['#E2785C', '#B5432B'] as const,
};

export const radius = {
  sm: 10,
  md: 16,
  lg: 22,
  xl: 30,
  pill: 999,
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 36,
};

export const font = {
  // System fonts render crisply; weights carry the hierarchy.
  black: '800' as const,
  bold: '700' as const,
  semibold: '600' as const,
  medium: '500' as const,
  regular: '400' as const,
};

export const type = {
  display: { fontSize: 40, fontWeight: font.black, letterSpacing: -1, color: colors.text },
  h1: { fontSize: 28, fontWeight: font.bold, letterSpacing: -0.5, color: colors.text },
  h2: { fontSize: 21, fontWeight: font.bold, letterSpacing: -0.3, color: colors.text },
  h3: { fontSize: 17, fontWeight: font.semibold, color: colors.text },
  body: { fontSize: 15, fontWeight: font.regular, color: colors.text },
  bodyDim: { fontSize: 15, fontWeight: font.regular, color: colors.textDim },
  label: { fontSize: 12.5, fontWeight: font.semibold, color: colors.textDim, letterSpacing: 0.4 },
  mono: { fontSize: 15, fontWeight: font.medium, color: colors.text, fontVariant: ['tabular-nums'] as const },
};

export const shadow = {
  card: {
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
  glow: {
    shadowColor: colors.crema,
    shadowOpacity: 0.45,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
};
