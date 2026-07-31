import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  Animated,
} from 'react-native';
import { useAlerts } from '../hooks/useAPI';

interface AlertItemProps {
  item: any;
  onDismiss: (alertId: string) => void;
}

const AlertItem: React.FC<AlertItemProps> = ({ item, onDismiss }) => {
  const [animatedValue] = useState(new Animated.Value(1));

  const getAlertStyle = () => {
    switch (item.alert_type) {
      case 'price_drop':
        return {
          icon: '📉',
          backgroundColor: '#EBF5FB',
          borderColor: '#2196F3',
          textColor: '#1565C0',
        };
      case 'price_milestone':
        return {
          icon: '🎯',
          backgroundColor: '#F0F4C3',
          borderColor: '#FBC02D',
          textColor: '#9C6D00',
        };
      case 'back_in_stock':
        return {
          icon: '✅',
          backgroundColor: '#E8F5E9',
          borderColor: '#4CAF50',
          textColor: '#2E7D32',
        };
      case 'deal_expiring':
        return {
          icon: '⏰',
          backgroundColor: '#FFEBEE',
          borderColor: '#EF5350',
          textColor: '#C62828',
        };
      default:
        return {
          icon: 'ℹ️',
          backgroundColor: '#F3E5F5',
          borderColor: '#9C27B0',
          textColor: '#6A1B9A',
        };
    }
  };

  const style = getAlertStyle();
  const timestamp = new Date(item.created_at);
  const timeAgo = getTimeAgo(timestamp);

  const handleDismiss = () => {
    Animated.timing(animatedValue, {
      toValue: 0,
      duration: 300,
      useNativeDriver: false,
    }).start(() => {
      onDismiss(item.id);
    });
  };

  return (
    <Animated.View style={{ opacity: animatedValue, marginBottom: 8 }}>
      <View
        style={[
          styles.alertCard,
          {
            backgroundColor: style.backgroundColor,
            borderColor: style.borderColor,
          },
        ]}
      >
        <View style={styles.iconContainer}>
          <Text style={styles.icon}>{style.icon}</Text>
        </View>

        <View style={styles.content}>
          <Text style={[styles.title, { color: style.textColor }]}>
            {item.title || 'Price Alert'}
          </Text>
          <Text style={[styles.message, { color: style.textColor }]} numberOfLines={2}>
            {item.message}
          </Text>
          <Text style={[styles.timestamp, { color: style.textColor }]}>
            {timeAgo}
          </Text>
        </View>

        <TouchableOpacity
          onPress={handleDismiss}
          style={styles.dismissButton}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Text style={[styles.dismissIcon, { color: style.textColor }]}>✕</Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
};

interface AlertsScreenProps {
  userId: string;
  unreadOnly?: boolean;
}

export const AlertsScreen: React.FC<AlertsScreenProps> = ({
  userId,
  unreadOnly = false,
}) => {
  const { alerts, loading, error, markAsRead, deleteAlert, refetch } = useAlerts(
    userId,
    unreadOnly
  );
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  const handleAlertPress = async (alertId: string) => {
    await markAsRead(alertId);
  };

  const unreadCount = alerts.filter((a) => !a.read).length;

  if (loading && !alerts.length) {
    return (
      <View style={styles.container}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#2196F3" />
          <Text style={styles.loadingText}>Loading alerts...</Text>
        </View>
      </View>
    );
  }

  if (error && !alerts.length) {
    return (
      <View style={styles.container}>
        <View style={styles.centerContainer}>
          <Text style={styles.errorText}>❌ Failed to load alerts</Text>
          <TouchableOpacity style={styles.retryButton} onPress={handleRefresh}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Alerts</Text>
          {unreadCount > 0 && (
            <View style={styles.badgeContainer}>
              <Text style={styles.badge}>{unreadCount} new</Text>
            </View>
          )}
        </View>
        <TouchableOpacity onPress={handleRefresh} disabled={loading}>
          <Text style={styles.refreshIcon}>🔄</Text>
        </TouchableOpacity>
      </View>

      {/* Alerts List */}
      {alerts.length > 0 ? (
        <FlatList
          data={alerts}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() => handleAlertPress(item.id)}
              activeOpacity={0.7}
            >
              <AlertItem item={item} onDismiss={deleteAlert} />
            </TouchableOpacity>
          )}
          contentContainerStyle={styles.listContent}
          refreshing={refreshing}
          onRefresh={handleRefresh}
          scrollEnabled={true}
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>🔔</Text>
          <Text style={styles.emptyTitle}>
            {unreadOnly ? 'No new alerts' : 'No alerts'}
          </Text>
          <Text style={styles.emptySubtext}>
            {unreadOnly
              ? 'You are all caught up!'
              : 'Set up price alerts to get notified'}
          </Text>
        </View>
      )}

      {/* Clear All Button */}
      {alerts.length > 0 && (
        <TouchableOpacity style={styles.clearAllButton}>
          <Text style={styles.clearAllText}>Clear History</Text>
        </TouchableOpacity>
      )}

      {error && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorBannerText}>⚠️ {error}</Text>
        </View>
      )}
    </View>
  );
};

// Helper function to format time
function getTimeAgo(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return date.toLocaleDateString();
}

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
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#333',
  },
  badgeContainer: {
    marginTop: 4,
  },
  badge: {
    fontSize: 12,
    color: '#2196F3',
    fontWeight: '600',
  },
  refreshIcon: {
    fontSize: 20,
  },
  listContent: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  alertCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 12,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  iconContainer: {
    marginRight: 12,
  },
  icon: {
    fontSize: 24,
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  message: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 4,
  },
  timestamp: {
    fontSize: 11,
    opacity: 0.7,
  },
  dismissButton: {
    marginLeft: 8,
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dismissIcon: {
    fontSize: 18,
    fontWeight: '700',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  emptyIcon: {
    fontSize: 48,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
  },
  emptySubtext: {
    fontSize: 13,
    color: '#999',
    textAlign: 'center',
    paddingHorizontal: 24,
  },
  clearAllButton: {
    marginHorizontal: 16,
    marginVertical: 12,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  clearAllText: {
    fontSize: 13,
    color: '#2196F3',
    fontWeight: '600',
    textAlign: 'center',
  },
  errorBanner: {
    backgroundColor: '#FFEBEE',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: '#EF5350',
  },
  errorBannerText: {
    fontSize: 12,
    color: '#C62828',
  },
  loadingText: {
    fontSize: 14,
    color: '#666',
  },
  errorText: {
    fontSize: 16,
    color: '#d32f2f',
  },
  retryButton: {
    paddingHorizontal: 24,
    paddingVertical: 10,
    backgroundColor: '#2196F3',
    borderRadius: 8,
  },
  retryText: {
    color: '#fff',
    fontWeight: '600',
  },
});

export default AlertsScreen;
