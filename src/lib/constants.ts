export const APP_NAME = 'Inventory Manager';

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  SIGNUP: '/signup',
  DASHBOARD: '/dashboard',
  CUSTOMERS: '/customers',
  PRODUCTS: '/products',
  PURCHASES: '/purchases',
  STOCK: '/stock',
  PROFILE: '/profile',
};

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    SIGNUP: '/auth/signup',
  },
  CUSTOMERS: '/customers',
  PRODUCTS: '/products',
  PURCHASES: '/purchases',
  STOCK: '/stock/update',
  CHAT: {
    CONVERSATIONS: '/chat/conversations',
    MESSAGES: (id: string) => `/chat/conversations/${id}/messages`,
  },
};

export const THEMES = {
  LIGHT: 'light',
  DARK: 'dark',
};
