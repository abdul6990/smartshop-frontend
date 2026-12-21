import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, TouchableOpacity, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { PAGE_WIDTH, COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/design-system';
import { LoginGate } from '../../components/LoginGate';
import { MeshGradientBG } from '../../components/ui/MeshGradientBG';
import { GlowCard } from '../../components/ui/GlowCard';
import { AffiliateNote } from '../../components/ui/AffiliateNote';
import { SkeletonCard } from '../../components/ui/SkeletonLoader';
import { LoadError, describeLoadError } from '../../components/ui/LoadError';
import { alertsAPI } from '../../utils/api';
import { notify } from '../../utils/notify';

export default function Alerts() {
  return (
    <LoginGate icon="notifications" title="Price drop alerts" reason="Log in and save a product. We check its price and tell you when it drops.">
      <AlertList />
    </LoginGate>
  );
}

function AlertList() {
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const fetchAlerts = async () => {
    try {
      const data = await alertsAPI.getAlerts();
      setAlerts(data.alerts || []);
      setLoadError(null);
    } catch (error) {
      console.error("Failed to fetch alerts:", error);
      setLoadError(describeLoadError(error, 'your alerts'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchAlerts();
  };

  const dismiss = async (id: string) => {
    try {
      await alertsAPI.deleteAlert(id);
      setAlerts((current) => current.filter((alert) => alert.id !== id));
    } catch (error: any) {
      notify('Could not dismiss alert', error?.message || 'Please try again.');
    }
  };

  const renderContent = () => {
    if (loading) {
      return (
        <View style={styles.grid}>
          <SkeletonCard />
        </View>
      );
    }

    if (alerts.length === 0 && loadError) return null;  // The error is shown above

    if (alerts.length === 0) {
      return (
        <View style={styles.emptyState}>
          <View style={[styles.iconContainer, SHADOWS.glow(COLORS.success, 0.4)]}>
            <Ionicons name="notifications-off-outline" size={48} color={COLORS.success} />
          </View>
          <Text style={styles.emptyText}>All caught up! 🎉</Text>
          <Text style={styles.emptySubtext}>{"We'll notify you when prices drop."}</Text>
        </View>
      );
    }

    return (
      <View style={styles.grid}>
        {alerts.map((alert) => {
          const dropPercent = alert.price_drop_percent?.toFixed(1);

          return (
            <View key={alert.id}>
              <GlowCard noPadding glowColor={COLORS.success} intensity={0.2}>
                <View style={styles.alertRow}>
                  {/* Left color stripe */}
                  <View style={[styles.stripe, { backgroundColor: COLORS.success }]} />
                  
                  <View style={styles.alertContent}>
                    <View style={styles.headerRow}>
                      <View style={{ flex: 1, gap: 2 }}>
                        <Text style={styles.alertTitle} numberOfLines={1}>{alert.product_name || 'Product Update'}</Text>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                          <Ionicons name="trending-down" size={12} color={COLORS.info} />
                          <Text style={styles.dropText}>Price dropped {dropPercent}%!</Text>
                        </View>
                      </View>
                    </View>
                    
                    <View style={styles.priceContainer}>
                      <View style={styles.priceBeforeAfter}>
                        <Text style={styles.oldPrice}>₹{alert.previous_price?.toLocaleString('en-IN')}</Text>
                        <Ionicons name="arrow-forward" size={14} color={COLORS.textMuted} />
                        <Text style={styles.newPrice}>₹{alert.new_price?.toLocaleString('en-IN')}</Text>
                      </View>
                      <TouchableOpacity style={styles.swipeHint} onPress={() => dismiss(alert.id)} accessibilityRole="button">
                        <Ionicons name="close" size={14} color={COLORS.textMuted} />
                        <Text style={styles.swipeText}>Dismiss</Text>
                      </TouchableOpacity>
                    </View>
                    
                    <View style={styles.footer}>
                      <Text style={styles.timeText}>{new Date(alert.created_at).toLocaleDateString()}</Text>
                      <TouchableOpacity style={styles.actionBtn} onPress={() => Linking.openURL(alert.buy_url || alert.product_url)} accessibilityRole="link">
                        <Text style={styles.actionText}>View on {alert.platform_name}</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              </GlowCard>
            </View>
          );
        })}
        <AffiliateNote items={alerts} />
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <MeshGradientBG />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.textPrimary} />}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Notifications</Text>
          {alerts.length > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{alerts.length}</Text>
            </View>
          )}
        </View>

        {loadError && !loading ? <LoadError message={loadError} onRetry={onRefresh} /> : null}
        {renderContent()}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  scrollContent: { ...PAGE_WIDTH, padding: SPACING.lg, paddingBottom: 100 },
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.xl, gap: SPACING.sm },
  title: { ...FONTS.h1, color: COLORS.textPrimary },
  badge: { backgroundColor: COLORS.gradientHot[0] + '30', paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADIUS.full, borderWidth: 1, borderColor: COLORS.gradientHot[0] },
  badgeText: { ...FONTS.badge, color: COLORS.gradientHot[0] },
  grid: { gap: SPACING.md },
  emptyState: { alignItems: 'center', justifyContent: 'center', height: 400 },
  iconContainer: { width: 96, height: 96, borderRadius: 48, backgroundColor: COLORS.bgCard, alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.lg, borderWidth: 1, borderColor: COLORS.glassBorder },
  emptyText: { ...FONTS.h2, color: COLORS.textPrimary },
  emptySubtext: { ...FONTS.body, color: COLORS.textSecondary, marginTop: SPACING.sm },
  alertRow: { flexDirection: 'row' },
  stripe: { width: 4 },
  alertContent: { flex: 1, padding: SPACING.lg },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: SPACING.md },
  alertTitle: { ...FONTS.body, color: COLORS.textPrimary, fontWeight: 'bold' },
  dropText: { ...FONTS.caption, color: COLORS.info, fontWeight: '600' },
  priceContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: SPACING.md },
  priceBeforeAfter: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm },
  oldPrice: { ...FONTS.bodySmall, color: COLORS.textMuted, textDecorationLine: 'line-through' },
  newPrice: { ...FONTS.h3, color: COLORS.info },
  swipeHint: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  swipeText: { fontSize: 10, color: COLORS.textMuted },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  timeText: { ...FONTS.caption, color: COLORS.textMuted },
  actionBtn: { paddingHorizontal: SPACING.md, paddingVertical: 6, borderRadius: RADIUS.pill, backgroundColor: COLORS.info + '20', borderWidth: 1, borderColor: COLORS.info },
  actionText: { ...FONTS.badge, color: COLORS.info },
});
