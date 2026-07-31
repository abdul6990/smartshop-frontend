import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { useRecommendations } from '../hooks/useAPI';

interface RecommendationItemProps {
  item: any;
  onPress: (productId: string) => void;
}

const RecommendationCard: React.FC<RecommendationItemProps> = ({ item, onPress }) => {
  const getScoreColor = (score: number) => {
    if (score >= 0.9) return '#4CAF50'; // Green
    if (score >= 0.75) return '#FFC107'; // Amber
    return '#FF9800'; // Orange
  };

  const getRecommendationBadge = (reason: string) => {
    if (reason.includes('sale')) return { text: '🔥 Sale', color: '#FF5252' };
    if (reason.includes('Trending')) return { text: '📈 Trending', color: '#2196F3' };
    if (reason.includes('Wishlist')) return { text: '❤️ Wishlist', color: '#E91E63' };
    return { text: '💡 For you', color: '#9C27B0' };
  };

  const badge = getRecommendationBadge(item.reason);

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => onPress(item.product_id)}
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        <Text style={styles.productName} numberOfLines={2}>
          {item.product_name}
        </Text>
        <View style={[styles.badge, { backgroundColor: badge.color }]}>
          <Text style={styles.badgeText}>{badge.text}</Text>
        </View>
      </View>

      <Text style={styles.reason}>{item.reason}</Text>

      <View style={styles.footer}>
        {item.current_price && (
          <Text style={styles.price}>₹{item.current_price.toFixed(0)}</Text>
        )}
        <View style={[styles.scoreBar, { backgroundColor: getScoreColor(item.score) }]}>
          <Text style={styles.scoreText}>{Math.round(item.score * 100)}%</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

interface RecommendationsListProps {
  userId: string;
  onProductPress?: (productId: string) => void;
}

export const RecommendationsList: React.FC<RecommendationsListProps> = ({
  userId,
  onProductPress = () => {},
}) => {
  const { recommendations, loading, error, refetch } = useRecommendations(userId);
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  if (loading && !recommendations.length) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#2196F3" />
        <Text style={styles.loadingText}>Finding best deals for you...</Text>
      </View>
    );
  }

  if (error && !recommendations.length) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>❌ {error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={handleRefresh}>
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (!recommendations.length) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>🛍️ No recommendations yet</Text>
        <Text style={styles.emptySubtext}>Browse products to get personalized suggestions</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>✨ Recommended For You</Text>
        <TouchableOpacity onPress={handleRefresh} disabled={loading}>
          <Text style={styles.refreshText}>🔄 Refresh</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={recommendations}
        keyExtractor={(item) => item.product_id}
        renderItem={({ item }) => (
          <RecommendationCard item={item} onPress={onProductPress} />
        )}
        scrollEnabled={false}
        contentContainerStyle={styles.listContent}
      />

      {error && (
        <View style={styles.warningBanner}>
          <Text style={styles.warningText}>⚠️ {error}</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  emptyContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
    gap: 8,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#333',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#333',
  },
  refreshText: {
    fontSize: 14,
    color: '#2196F3',
    fontWeight: '600',
  },
  listContent: {
    gap: 8,
    padding: 8,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    marginHorizontal: 8,
    marginVertical: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  productName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 16,
    marginLeft: 8,
  },
  badgeText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  reason: {
    fontSize: 13,
    color: '#666',
    marginBottom: 10,
    lineHeight: 18,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  price: {
    fontSize: 18,
    fontWeight: '700',
    color: '#2196F3',
  },
  scoreBar: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  scoreText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 12,
  },
  loadingText: {
    fontSize: 14,
    color: '#666',
  },
  errorText: {
    fontSize: 16,
    color: '#d32f2f',
    textAlign: 'center',
  },
  retryButton: {
    paddingHorizontal: 24,
    paddingVertical: 10,
    backgroundColor: '#2196F3',
    borderRadius: 8,
    marginTop: 16,
  },
  retryText: {
    color: '#fff',
    fontWeight: '600',
  },
  warningBanner: {
    backgroundColor: '#fff3cd',
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#ffc107',
  },
  warningText: {
    fontSize: 13,
    color: '#856404',
  },
});

export default RecommendationsList;
