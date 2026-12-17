import { router } from 'expo-router';
import { clearUser, getAccessToken } from './auth';
import { API_BASE_URL } from '../constants/api-config';

/** Open the login page and close the pages below it, which may still show the last customer's data. */
export function openLoginPage(reason?: 'ended' | 'deleted') {
  if (router.canDismiss()) router.dismissAll();
  router.replace((reason ? `/login?reason=${reason}` : '/login') as any);
}

/** Forget the ended login and open the login page, which explains why. */
async function askToLogIn(): Promise<never> {
  await clearUser();
  openLoginPage('ended');
  throw new Error('Please log in to continue.');
}

/**
 * Generic API request wrapper with authentication
 */
export async function apiRequest(
  endpoint: string,
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' = 'GET',
  body?: any,
  options?: { skipAuth?: boolean; optionalAuth?: boolean }
): Promise<any> {
  try {
    // Get token from AsyncStorage
    let headers: any = {
      'Content-Type': 'application/json',
    };

    if (!options?.skipAuth) {
      const accessToken = await getAccessToken();
      if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
      } else if (!options?.optionalAuth) {
        return await askToLogIn();
      }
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

    if (response.status === 401 && !options?.skipAuth) {
      return await askToLogIn();
    }

    if (!response.ok) {
      const body = await response.json().catch(() => null);
      const detail = typeof body?.detail === 'string' ? body.detail : `Request failed (${response.status})`;
      console.error(`❌ API Error: ${response.status} - ${detail}`);
      throw new Error(detail);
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
  async addProduct(product: { name: string; url: string; targetPrice?: number; emailAlerts?: boolean }) {
    try {
      const response = await apiRequest('/api/wishlist/add', 'POST', {
        product_id: product.url,
        product_name: product.name,
        product_url: product.url,
        target_price: product.targetPrice || null,
        email_alerts: product.emailAlerts,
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
  /** Get the signed-in user's alert feed. */
  async getAlerts() {
    return apiRequest('/api/alerts/user', 'GET');
  },

  /** Mark an alert as read for the signed-in user. */
  async markRead(alertId: string) {
    return apiRequest(`/api/alerts/${alertId}/read`, 'POST');
  },

  /** Delete an alert owned by the signed-in user. */
  async deleteAlert(alertId: string) {
    return apiRequest(`/api/alerts/${alertId}`, 'DELETE');
  },
};

/**
 * Products API methods
 */
export const productsAPI = {
  /**
   * Search for products. Anyone can search; a login gives the customer a search limit of their own.
   * The advice is left out, because it takes several seconds more (see useAdvice).
   */
  async search(productName: string) {
    try {
      return await apiRequest(
        '/api/analyze',
        'POST',
        { product_name: productName, include_advice: false },
        { optionalAuth: true }
      );
    } catch (error) {
      // Without a connection fetch() fails with a TypeError, whose own words mean nothing to a customer.
      if (error instanceof TypeError) {
        throw new Error('We could not reach our server. Check your internet connection and try again.');
      }
      throw error;
    }
  },

  /**
   * Get product price history
   */
  async getPriceHistory(productId: string) {
    return apiRequest(`/price-history/${productId}?days=90`, 'GET');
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
    return apiRequest(`/price-prediction/${productId}`, 'GET');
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

  /** Permanently delete the signed-in customer's account and personal data. */
  async deleteAccount() {
    return apiRequest('/api/account', 'DELETE');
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
