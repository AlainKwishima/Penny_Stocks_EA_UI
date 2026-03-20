export const PSAA_COLORS = {
  bgApp: '#0D1B2A',
  bgSurface: '#111827',
  bgElevated: '#1F2937',
  bgDark: '#060C14',
  gold: '#F0A500',
  goldLight: '#FFD166',
  cyan: '#00D4FF',
  positive: '#00C875',
  negative: '#FF4D4D',
  warning: '#FF8C00',
  pump: '#A855F7',
  textPrimary: '#F1F5F9',
  textMuted: '#94A3B8',
  border: '#374151',
} as const;

export const SIGNAL_STYLES = {
  STRONG_BUY: { text: '#00C875', bg: '#0A2A1A', border: '#00C875', glow: true },
  BUY:        { text: '#00C875', bg: '#061A10', border: '#1A5A35', glow: false },
  WATCHLIST:  { text: '#F0A500', bg: '#1A1200', border: '#F0A500', glow: false },
  NEUTRAL:    { text: '#64748B', bg: '#111827', border: '#374151', glow: false },
  CAUTION:    { text: '#FF8C00', bg: '#1A0E00', border: '#FF8C00', glow: false },
  AVOID:      { text: '#FF4D4D', bg: '#1A0000', border: '#FF4D4D', glow: false },
  PUMP:       { text: '#A855F7', bg: '#1A0A2A', border: '#A855F7', glow: true },
  HALTED:     { text: '#FF4D4D', bg: '#2A0A00', border: '#FF4D4D', glow: true },
} as const;

export type SignalLevel = keyof typeof SIGNAL_STYLES;
