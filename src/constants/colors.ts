import { green, grey, red, yellow } from '@mui/material/colors';

export const COLORS = {
  PAYMENT_STATUS: {
    PAID: green[600],
    PENDING: red[600],
    CANCELLED: grey[600],
  },
  SERVICE_STATUS: {
    ACTIVE: green[600],
    INACTIVE: red[600],
    CANCEL: grey[600],
  },
  NEED_TO_PAY: yellow[600],
  COLOR_DETAIL: '#33E9FD',
  COLOR_PRIMARY: '#2764EB',
  COLOR_TEXT: '#fff',
  PRIMARY: '#131B2E',
  STATUS: {
    COMPLETED: '#17A34A',
    PENDING: '#BA1B1C',
    IN_PROGRESS: '#E7A22F',
    WARNING: '#D9822B',
    ERROR: '#BA1A1A'
  },
};


export const C = {
  bg: '#0B1220',
  surface: '#111A2E',
  card: '#080b13',
  border: 'rgba(255,255,255,0.08)',
  cyan: '#2FB7F6',
  blue: '#2E8BF6',
  text: '#FFFFFF',
  textMuted: '#9AA4B2',
  disabled: '#2A3140',
  green: '#22C55E',
  red: '#EF4444',
  yellow: '#F5C518',
  orange: '#F59E0B',
  base: '#1FA3E0',
  track: 'rgba(255,255,255,0.12)',
  bgMuted: '#080b14',
  btnGradient: "linear-gradient(180deg, #3BA7F0 0%, #2F80ED 100%)",
};

 // Nền mờ theo màu (dùng cho chip / tile icon)
export const soft = (hex: string, alpha = 0.15) => {
    const h = hex.replace('#', '');
    const r = parseInt(h.substring(0, 2), 16);
    const g = parseInt(h.substring(2, 4), 16);
    const b = parseInt(h.substring(4, 6), 16);
    return `rgba(${r},${g},${b},${alpha})`;
};