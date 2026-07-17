// API Configuration
export const API_BASE_URL = __DEV__
  ? 'http://192.168.43.28:9000'  // Host Wi-Fi IP address
  : 'http://YOUR_PRODUCTION_URL';

export const API_ENDPOINTS = {
  DETECT: '/api/detect/',
};

// Theme Colors (from SLPA brand)
export const COLORS = {
  slpa: {
    blue: '#00AFEF',
    blueDark: '#0284C7',
    gold: '#F2B209',
    bg: '#F8FAFC',
    border: '#E5E7EB',
    text: '#0F172A',
  },
  dark: {
    bg: '#0F172A',
    text: '#F8FAFC',
    border: 'rgba(229, 231, 235, 0.2)',
  },
};

// Languages
export const LANGUAGES = {
  EN: 'en',
  SI: 'si',
  TA: 'ta',
};
