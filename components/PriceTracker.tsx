import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { usePriceHistory, useBuyRecommendation } from '../hooks/useAPI';

interface PriceChartProps {
  data: any[];
}

const SimpleLineChart: React.FC<PriceChartProps> = ({ data }) => {
  if (!data || data.length < 2) return null;

  const prices = data.map((item) => item.price);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const range = maxPrice - minPrice || 1;

  const width = Dimensions.get('window').width - 32;
  const height = 150;
  const pointSpacing = width / (data.length - 1);

  return (
    <View style={styles.chartContainer}>
      <View style={{ width, height, position: 'relative' }}>
        {/* Grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio) => (
          <View
            key={`grid-${ratio}`}
            style={{
              position: 'absolute',
              top: height * ratio,
              left: 0,
              right: 0,
              height: 1,
              backgroundColor: '#eee',
            }}
          />
        ))}

        {/* Line chart */}
        <svg width={width} height={height} style={{ position: 'absolute' }}>
          <polyline
            points={data
              .map((item, index) => {
                const y = height - ((item.price - minPrice) / range) * height;
                return `${index * pointSpacing},${y}`;
              })
              .join(' ')}
            fill="none"
            stroke="#2196F3"
            strokeWidth="2"
          />
          {data.map((item, index) => {
            const y = height - ((item.price - minPrice) / range) * height;
            return (
              <circle
                key={`point-${index}`}
                cx={index * pointSpacing}
                cy={y}
                r="3"
                fill="#2196F3"
              />
            );
          })}
        </svg>
      </View>

      {/* Price labels */}
      <View style={styles.priceLabels}>
        <Text style={styles.priceLabel}>₹{maxPrice.toFixed(0)}</Text>
        <Text style={styles.priceLabel}>₹{minPrice.toFixed(0)}</Text>
      </View>
    </View>
  );
};

interface PriceTrackerProps {
  productId: string;
  productName?: string;
  days?: number;
}

export const PriceTracker: React.FC<PriceTrackerProps> = ({
  productId,
  productName = 'Product',
  days = 30,
}) => {
  const { priceData, loading: priceLoading, error: priceError } = usePriceHistory(
    productId,
    days
  );
  const { recommendation, loading: recLoading, error: recError } = useBuyRecommendation(
    productId
  );

  const loading = priceLoading || recLoading;
  const error = priceError || recError;

  const getRecommendationStyle = () => {
    switch (recommendation?.recommendation) {
      case 'buy_now':
        return { backgroundColor: '#4CAF50', emoji: '✅' };
      case 'wait_few_days':
        return { backgroundColor: '#FFC107', emoji: '⏳' };
      case 'wait':
        return { backgroundColor: '#FF9800', emoji: '⏸️' };
      default:
        return { backgroundColor: '#9C27B0', emoji: '❓' };
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#2196F3" />
      </View>
    );
  }

  if (error && !priceData) {
    return (
      <View style={styles.container}>
        <Text style={styles.error}>Error loading price data</Text>
      </View>
    );
  }

  if (!priceData) {
    return (
      <View style={styles.container}>
        <Text style={styles.placeholder}>No price data available</Text>
      </View>
    );
  }

  const recStyle = getRecommendationStyle();

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.productName}>{productName}</Text>
          <Text style={styles.trackedDays}>
            Tracked for {priceData.days_tracked} days
          </Text>
        </View>
        <View style={styles.currentPrice}>
          <Text style={styles.price}>₹{priceData.current_price.toFixed(0)}</Text>
        </View>
      </View>

      {/* Price Chart */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Price Trend</Text>
        <SimpleLineChart data={priceData.history || []} />
      </View>

      {/* Price Statistics */}
      <View style={styles.statsGrid}>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Lowest</Text>
          <Text style={styles.statValue}>₹{priceData.lowest_price.toFixed(0)}</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Highest</Text>
          <Text style={styles.statValue}>₹{priceData.highest_price.toFixed(0)}</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Average</Text>
          <Text style={styles.statValue}>₹{priceData.average_price.toFixed(0)}</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statLabel}>Trend</Text>
          <Text
            style={[
              styles.statValue,
              {
                color:
                  priceData.price_trend === 'down'
                    ? '#4CAF50'
                    : priceData.price_trend === 'up'
                    ? '#f44336'
                    : '#2196F3',
              },
            ]}
          >
            {priceData.price_trend === 'down'
              ? '📉 Down'
              : priceData.price_trend === 'up'
              ? '📈 Up'
              : '➡️ Stable'}
          </Text>
        </View>
      </View>

      {/* AI Recommendation */}
      {recommendation && (
        <View style={[styles.section, styles.recommendationSection]}>
          <View
            style={[styles.recommendationCard, { backgroundColor: recStyle.backgroundColor }]}
          >
            <Text style={styles.recEmoji}>{recStyle.emoji}</Text>
            <View style={styles.recContent}>
              <Text style={styles.recTitle}>{recommendation.reason}</Text>
              <Text style={styles.recConfidence}>
                Confidence: {Math.round(recommendation.confidence * 100)}%
              </Text>
              {recommendation.wait_days > 0 && (
                <Text style={styles.recWait}>Wait {recommendation.wait_days} days</Text>
              )}
            </View>
          </View>
        </View>
      )}

      {/* Savings Summary */}
      {priceData.lowest_price < priceData.current_price && (
        <View style={styles.section}>
          <View style={styles.savingsCard}>
            <Text style={styles.savingsLabel}>Potential Savings</Text>
            <Text style={styles.savingsAmount}>
              ₹{(priceData.current_price - priceData.lowest_price).toFixed(0)}
            </Text>
            <Text style={styles.savingsPercent}>
              {(
                ((priceData.current_price - priceData.lowest_price) /
                  priceData.current_price) *
                100
              ).toFixed(1)}
              % off lowest price
            </Text>
          </View>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    backgroundColor: '#fff',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  productName: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
    marginBottom: 4,
  },
  trackedDays: {
    fontSize: 12,
    color: '#999',
  },
  currentPrice: {
    alignItems: 'flex-end',
  },
  price: {
    fontSize: 24,
    fontWeight: '700',
    color: '#2196F3',
  },
  section: {
    backgroundColor: '#fff',
    marginVertical: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  chartContainer: {
    alignItems: 'center',
  },
  priceLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingHorizontal: 8,
  },
  priceLabel: {
    fontSize: 12,
    color: '#666',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    padding: 8,
  },
  statCard: {
    flex: 0.5,
    backgroundColor: '#fff',
    padding: 12,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  statLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#333',
  },
  recommendationSection: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  recommendationCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 12,
    borderRadius: 8,
    gap: 12,
  },
  recEmoji: {
    fontSize: 24,
  },
  recContent: {
    flex: 1,
  },
  recTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
    marginBottom: 4,
  },
  recConfidence: {
    fontSize: 12,
    color: '#fff',
    opacity: 0.9,
  },
  recWait: {
    fontSize: 12,
    color: '#fff',
    marginTop: 4,
    fontWeight: '500',
  },
  savingsCard: {
    backgroundColor: '#4CAF50',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  savingsLabel: {
    fontSize: 12,
    color: '#fff',
    opacity: 0.9,
  },
  savingsAmount: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
    marginVertical: 4,
  },
  savingsPercent: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '600',
  },
  error: {
    fontSize: 14,
    color: '#d32f2f',
    textAlign: 'center',
  },
  placeholder: {
    fontSize: 14,
    color: '#999',
    textAlign: 'center',
  },
});

export default PriceTracker;
