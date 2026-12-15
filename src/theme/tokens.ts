export const COLORS = {
  primary: '#0D5931', // Verde escuro (principal)
  secondary: '#89B85A', // Verde claro revisto (Figma / Pitch #2)
  secondaryAlt: '#9ED16B', // Verde claro legado (manter apenas se necessário)
  accent: '#FFAF42', // Laranja
  neutral: '#544A38', // Castanho
  text: '#2D3236', // Texto principal
  textMuted: '#647078',
  background: '#F8FAF8',
  surface: '#FFFFFF',
  surfaceTint: '#EFF5F0',
  border: '#DCE5DF',
  danger: '#C93B3B',
} as const;

export const FONTS = {
  brand: 'Fredoka_600SemiBold',
  heading: 'Manrope_700Bold',
  subheading: 'Manrope_600SemiBold',
  body: 'Manrope_500Medium',
  regular: 'Manrope_400Regular',
} as const;

export const RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
} as const;
