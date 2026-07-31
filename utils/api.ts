import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';
import { getUserId } from './auth';
import { API_BASE_URL } from '../constants/api-config';

/**
 * Generic API request wrapper with authentication
 */
async function apiRequest(
  endpoint: string,
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'GET',
  body?: any,
  options?: { skipAuth?: boolean }
): Promise<any> {
  try {
    // Get token from AsyncStorage
    let headers: any = {
      'Content-Type': 'application/json',
    };

    if (!options?.skipAuth) {
      const userId = await getUserId();
      if (!userId) {
        throw new Error('No authentication token found. Please log in first.');
      }
      headers['Authorization'] = `Bearer ${userId}`;
    }

    const url = `${API_BASE_URL}${endpoint}`;
    const config: RequestInit = {
      method,
      headers,
    };

    if (body && (method === 'POST' || method === 'PUT')) {
      config.body = JSON.stringify(body);
    }

    console.log(`📡 ${method} ${endpoint}`, body ? `with body: ${JSON.stringify(body)}` : '');

    const response = await fetch(url, config);

    // Handle 401 Unauthorized - redirect to login
    if (response.status === 401) {
      await AsyncStorage.removeItem('user_id');
      throw new Error('Session expired. Please log in again.');
    }

    if (!response.ok) {
      const error = await response.text();
      console.error(`❌ API Error: ${response.status} - ${error}`);
      throw new Error(`API Error: ${response.status} - ${error}`);
    }

    const data = await response.json();
    console.log(`✅ ${endpoint} response:`, data);
    return data;

  } catch (error) {
    console.error(`❌ Request failed:`, error);
    throw error;
  }
}

/**
 * Wishlist API methods
 */
export const wishlistAPI = {
  /**
   * Add product to user's default wishlist
   */
  async addProduct(productId: string, targetPrice?: number, productName?: string, platform?: string, initialPrice?: number) {
    try {
      const response = await apiRequest('/api/wishlist/add', 'POST', {
        product_id: productId,
        target_price: targetPrice || null,
        product_name: productName,
        platform: platform,
        initial_price: initialPrice || null
      });
      return {
        success: response.success !== false,
        ...response
      };
    } catch (error: any) {
      console.error('❌ addProduct error:', error);
      return {
        success: false,
        message: error.message
      };
    }
  },

  /**
   * Get user's default wishlist with all items
   */
  async getWishlist() {
    try {
      const response = await apiRequest('/api/wishlist', 'GET');
      return {
        success: true,
        ...response
      };
    } catch (error: any) {
      console.error('❌ getWishlist error:', error);
      return {
        success: false,
        message: error.message,
        items: []
      };
    }
  },

  /**
   * Remove item from wishlist
   */
  async removeItem(itemId: string) {
    try {
      const response = await apiRequest(`/api/wishlist-items/${itemId}`, 'DELETE');
      return {
        success: response.success !== false,
        ...response
      };
    } catch (error: any) {
      console.error('❌ removeItem error:', error);
      return {
        success: false,
        message: error.message
      };
    }
  },

  /**
   * Mark item as purchased
   */
  async markPurchased(
    itemId: string,
    platformId: string,
    purchasePrice: number
  ) {
    return apiRequest(`/api/wishlist-items/${itemId}/purchased`, 'POST', {
      platform_id: platformId,
      purchase_price: purchasePrice,
    });
  },
};

/**
 * Price Alerts API methods
 */
export const alertsAPI = {
  /**
   * Create a price alert for a product
   */
  async createAlert(productId: string, alertPrice: number) {
    return apiRequest('/api/price-alerts', 'POST', {
      product_id: productId,
      alert_price: alertPrice,
    });
  },

  /**
   * Get user's price alerts
   */
  async getAlerts() {
    return apiRequest('/api/price-alerts', 'GET');
  },

  /**
   * Delete a price alert
   */
  async deleteAlert(alertId: string) {
    return apiRequest(`/api/price-alerts/${alertId}`, 'DELETE');
  },
};

/**
 * Products API methods
 */
export const productsAPI = {
  /**
   * Search for products
   */
  async search(productName: string, userEmail: string) {
    return apiRequest('/api/search', 'POST', {
      product_name: productName,
      user_email: userEmail,
    });
  },

  /**
   * Get product price history
   */
  async getPriceHistory(productId: string) {
    return apiRequest(`/api/price-history/${productId}`, 'GET');
  },

  /**
   * Get product details with current prices
   */
  async getProduct(productId: string) {
    return apiRequest(`/api/products/${productId}`, 'GET');
  },

  /**
   * Get price predictions for a product
   */
  async getPrediction(productId: string) {
    return apiRequest(`/api/predictions/${productId}`, 'GET');
  },
};

/**
 * Auth API methods
 */
export const authAPI = {
  /**
   * Request OTP to email
   */
  async requestOTP(email: string) {
    return apiRequest(
      '/api/auth/otp/request',
      'POST',
      { email },
      { skipAuth: true }
    );
  },

  /**
   * Verify OTP and get user token
   */
  async verifyOTP(email: string, otp: string) {
    return apiRequest(
      '/api/auth/otp/verify',
      'POST',
      { email, otp },
      { skipAuth: true }
    );
  },

  /**
   * Get current user info (if already authenticated)
   */
  async getCurrentUser() {
    return apiRequest('/api/auth/me', 'GET');
  },
};

export default {
  wishlistAPI,
  alertsAPI,
  productsAPI,
  authAPI,
  apiRequest,
};
