/**
 * SmartShop AI — Centralized API Configuration
 * 
 * Change API_BASE_URL here to switch between:
 * - localhost (Expo web / emulator): http://127.0.0.1:8000
 * - Physical device on same WiFi: http://192.168.x.x:8000
 * - Deployed server: https://your-domain.com
 */
import { Platform } from 'react-native';

// For Android emulator, 10.0.2.2 maps to host machine's localhost
// For iOS simulator / web, use 127.0.0.1
// For physical device, use your computer's LAN IP
const getBaseUrl = () => {
  // Support the original documented name while standardising on
  // EXPO_PUBLIC_API_BASE_URL for new deployments.
  const envBaseUrl = (
    process.env.EXPO_PUBLIC_API_BASE_URL || process.env.EXPO_PUBLIC_API_URL
  )?.trim();
  if (envBaseUrl) {
    return envBaseUrl.replace(/\/$/, '');
  }

  // Defaults for local development when EXPO_PUBLIC_API_BASE_URL is not set.
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:8000';
  }

  return 'http://127.0.0.1:8000';
};

export const API_BASE_URL = getBaseUrl();

// Helper to build API endpoints
export const API = {
  // Auth
  requestOtp: `${API_BASE_URL}/api/auth/request-otp`,
  verifyOtp: `${API_BASE_URL}/api/auth/verify-otp`,

  // Search & Analysis
  analyze: `${API_BASE_URL}/api/analyze`,
  suggestions: `${API_BASE_URL}/api/suggestions`,
  advice: (searchId: string) => `${API_BASE_URL}/api/advice/${searchId}`,
  compare: `${API_BASE_URL}/api/compare`,

  // Dashboard
  dashboard: `${API_BASE_URL}/api/dashboard`,

  // Wishlist
  wishlist: `${API_BASE_URL}/api/wishlist`,

  // Deals
  deals: `${API_BASE_URL}/api/deals`,

  // Alerts
  alerts: `${API_BASE_URL}/api/alerts/user`,
  alertRead: (alertId: string) => `${API_BASE_URL}/api/alerts/${alertId}/read`,

  // Price Tracker
  trackPrice: `${API_BASE_URL}/api/price-tracker/track`,
  priceHistory: (productId: string) => `${API_BASE_URL}/price-history/${productId}`,
  priceRecommendation: (productId: string) => `${API_BASE_URL}/api/price-tracker/recommendation?product_id=${productId}`,

  // Health
  health: `${API_BASE_URL}/api/health`,
};
