import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { LineChart } from 'react-native-chart-kit';

interface PriceDataPoint {
  date: string;
  price: number;
  platform: string;
}

interface PriceChartProps {
  productId: number;
  productName: string;
  days?: number;
}

export const PriceChart: React.FC<PriceChartProps> = ({ productId, productName, days = 30 }) => {
  const [chartData, setChartData] = useState<any>(null);
  const [trend, setTrend] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchPriceHistory();
  }, [productId, days]);

  const fetchPriceHistory = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `http://localhost:8000/price-history/${productId}?days=${days}`
      );
      const data = await response.json();

      if (data.success && data.data_points) {
        formatChartData(data);
        setTrend(data.trend);
      } else {
        setError('No price history available');
      }
    } catch (err) {
      setError('Failed to load price history');
    } finally {
      setLoading(false);
    }
  };

  const formatChartData = (data: any) => {
    const prices = data.data_points.map((p: PriceDataPoint) => p.price);
    const labels = data.data_points.map((p: PriceDataPoint) => {
      const date = new Date(p.date);
      return `${date.getDate()}/${date.getMonth() + 1}`;
    });

    setChartData({
      labels: labels.slice(-7), // Last 7 data points
      datasets: [
        {
          data: prices.slice(-7),
          color: () => getTrendColor(data.trend),
          strokeWidth: 2,
        },
      ],
    });
  };

  const getTrendColor = (trendValue: string) => {
    switch (trendValue) {
      case 'up':
        return '#FF6B6B'; // Red for price going up
      case 'down':
        return '#51CF66'; // Green for price going down
      default:
        return '#4C9DFF'; // Blue for stable
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#4C9DFF" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  if (!chartData) {
    return null;
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{productName}</Text>
        <Text style={[styles.trendBadge, { backgroundColor: getTrendColor(trend) }]}>
          {trend.toUpperCase()}
        </Text>
      </View>

      <LineChart
        data={chartData}
        width={300}
        height={220}
        chartConfig={{
          backgroundColor: '#1a1a1a',
          backgroundGradientFrom: '#1a1a1a',
          backgroundGradientTo: '#1a1a1a',
          color: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
          labelColor: (opacity = 1) => `rgba(255, 255, 255, ${opacity})`,
          style: {
            borderRadius: 16,
          },
          propsForDots: {
            r: '6',
            strokeWidth: '2',
            stroke: getTrendColor(trend),
          },
        }}
        style={{
          marginVertical: 8,
          borderRadius: 16,
        }}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    backgroundColor: '#0a0a0a',
    borderRadius: 12,
    marginVertical: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
  trendBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
  errorText: {
    color: '#FF6B6B',
    textAlign: 'center',
    fontSize: 14,
  },
});

export default PriceChart;
