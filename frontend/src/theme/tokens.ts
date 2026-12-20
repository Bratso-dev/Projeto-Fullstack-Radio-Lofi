/**
 * Vaporwave limpo: noite índigo, ciano e rosa como sinais — nunca como halo.
 * Cor de destaque de cada estação vem do backend (theme_color) e sobrepõe `accent`.
 */
export const colors = {
  night: '#0A0820',
  surface: '#15113A',
  surfaceRaised: '#1E1850',
  line: 'rgba(214, 205, 255, 0.14)',
  lineStrong: 'rgba(214, 205, 255, 0.28)',
  text: '#F4F0FF',
  textMuted: '#B3ABDB',
  textFaint: '#8A82B8',
  cyan: '#5EE7FF',
  pink: '#FF71CE',
  danger: '#FF8A8A',
  scrim: 'rgba(6, 4, 22, 0.72)',
} as const;

export const fonts = {
  pixel: 'VT323_400Regular',
  body: 'SpaceGrotesk_400Regular',
  medium: 'SpaceGrotesk_500Medium',
  bold: 'SpaceGrotesk_700Bold',
} as const;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 } as const;
export const radius = { sm: 6, md: 10, lg: 16, pill: 999 } as const;

export const R2_BACKGROUNDS = 'https://pub-c1380a9668c943e5b08ac47220bb1bfa.r2.dev/backgrounds';

/** Hex -> rgba com alpha, para tingir superfícies com a cor da estação. */
export const withAlpha = (hex: string, alpha: number) => {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h.slice(0, 6);
  const n = parseInt(full, 16);
  if (Number.isNaN(n)) return `rgba(94, 231, 255, ${alpha})`;
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
};
