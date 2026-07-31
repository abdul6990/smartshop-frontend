import { useState, useEffect, useCallback } from 'react';

const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'http://localhost:8000/api';

// Hook for fetching personalized recommendations
export const useRecommendations = (userId: string) => {
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRecommendations = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `${API_BASE_URL}/recommendations/personalized?user_id=${userId}`
      );
      if (!response.ok) throw new Error('Failed to fetch recommendations');
      const data = await response.json();
      setRecommendations(data.recommendations || []);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      setRecommendations([]);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (userId) {
      fetchRecommendations();
    }
  }, [userId, fetchRecommendations]);

  return { recommendations, loading, error, refetch: fetchRecommendations };
};

// Hook for fetching price history and trends
export const usePriceHistory = (productId: string, days: number = 30) => {
  const [priceData, setPriceData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPriceHistory = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `${API_BASE_URL}/price-tracker/history?product_id=${productId}&days=${days}`
      );
      if (!response.ok) throw new Error('Failed to fetch price history');
      const data = await response.json();
      setPriceData(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      setPriceData(null);
    } finally {
      setLoading(false);
    }
  }, [productId, days]);

  useEffect(() => {
    if (productId) {
      fetchPriceHistory();
    }
  }, [productId, fetchPriceHistory]);

  return { priceData, loading, error, refetch: fetchPriceHistory };
};

// Hook for getting buy recommendations
export const useBuyRecommendation = (productId: string) => {
  const [recommendation, setRecommendation] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchRecommendation = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `${API_BASE_URL}/price-tracker/recommendation?product_id=${productId}`
      );
      if (!response.ok) throw new Error('Failed to fetch recommendation');
      const data = await response.json();
      setRecommendation(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      setRecommendation(null);
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    if (productId) {
      fetchRecommendation();
    }
  }, [productId, fetchRecommendation]);

  return { recommendation, loading, error, refetch: fetchRecommendation };
};

// Hook for fetching user alerts
export const useAlerts = (userId: string, unreadOnly: boolean = false) => {
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAlerts = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `${API_BASE_URL}/alerts/user?user_id=${userId}&unread_only=${unreadOnly}`
      );
      if (!response.ok) throw new Error('Failed to fetch alerts');
      const data = await response.json();
      setAlerts(data.alerts || []);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      setAlerts([]);
    } finally {
      setLoading(false);
    }
  }, [userId, unreadOnly]);

  const markAsRead = useCallback(async (alertId: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/alerts/${alertId}/read`, {
        method: 'POST',
      });
      if (response.ok) {
        setAlerts((prev) => 
          prev.map((alert) => 
            alert.id === alertId ? { ...alert, read: true } : alert
          )
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    }
  }, []);

  const deleteAlert = useCallback(async (alertId: string) => {
    try {
      const response = await fetch(`${API_BASE_URL}/alerts/${alertId}`, {
        method: 'DELETE',
      });
      if (response.ok) {
        setAlerts((prev) => prev.filter((alert) => alert.id !== alertId));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    }
  }, []);

  useEffect(() => {
    if (userId) {
      fetchAlerts();
    }
  }, [userId, fetchAlerts]);

  return { alerts, loading, error, markAsRead, deleteAlert, refetch: fetchAlerts };
};

// Hook for category trends
export const useCategoryTrends = (category: string, limit: number = 10) => {
  const [trends, setTrends] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTrends = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `${API_BASE_URL}/recommendations/category-trends?category=${category}&limit=${limit}`
      );
      if (!response.ok) throw new Error('Failed to fetch trends');
      const data = await response.json();
      setTrends(data.trends || []);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
      setTrends([]);
    } finally {
      setLoading(false);
    }
  }, [category, limit]);

  useEffect(() => {
    if (category) {
      fetchTrends();
    }
  }, [category, fetchTrends]);

  return { trends, loading, error, refetch: fetchTrends };
};
