export const COLORS = {
  // Messenger Blue theme
  primary: '#2563EB',       // Blue 600 - vibrant, modern messenger blue
  primaryDark: '#1D4ED8',   // Blue 700 - high-contrast deep blue
  primaryDeep: '#1E3A8A',   // Blue 900 - royal navy accent
  primaryLight: '#DBEAFE',  // Blue 100 - soft blue for badges & highlights
  primaryMuted: '#EFF6FF',  // Blue 50 - subtle wash for active states & bubbles
  background: '#F8FAFC',    // Slate 50 - clean crisp off-white canvas
  card: '#FFFFFF',          // Pure white card surfaces
  cardAlt: '#F1F5F9',       // Slate 100 - subtle secondary card surface
  text: '#0F172A',          // Slate 900 - deep charcoal text
  textSecondary: '#475569', // Slate 600 - accessible secondary text
  textMuted: '#94A3B8',     // Slate 400 - timestamps & subtle icons
  border: '#E2E8F0',        // Slate 200 - crisp borders & dividers
  borderLight: '#F1F5F9',   // Slate 100 - hairline dividers
  white: '#FFFFFF',
  online: '#10B981',        // Emerald 500 - online indicator dot
  offline: '#94A3B8',       // Gray offline indicator
  unreadBadge: '#2563EB',   // Unread message badge background
  unreadText: '#FFFFFF',    // Unread count text
  success: '#10B981',
  warning: '#F59E0B',
  warningLight: '#FEF3C7',
  danger: '#EF4444',
  dangerLight: '#FEE2E2',
};

export const AVATAR_COLORS = [
  { bg: '#DBEAFE', text: '#1D4ED8' }, // Blue
  { bg: '#E0E7FF', text: '#4338CA' }, // Indigo
  { bg: '#CFFAFE', text: '#0E7490' }, // Cyan
  { bg: '#EDE9FE', text: '#6D28D9' }, // Purple
  { bg: '#FCE7F3', text: '#BE185D' }, // Pink
  { bg: '#FEF3C7', text: '#B45309' }, // Amber
  { bg: '#D1FAE5', text: '#047857' }, // Emerald
  { bg: '#FFEDD5', text: '#C2410C' }, // Orange
];

export const SHADOWS = {
  sm: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  card: {
    shadowColor: '#1E3A8A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  modal: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 8,
  },
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const RADII = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  full: 9999,
};
