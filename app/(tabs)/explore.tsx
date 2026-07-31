
import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, Dimensions, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/design-system';
import { MeshGradientBG } from '../../components/ui/MeshGradientBG';
import { GlowCard } from '../../components/ui/GlowCard';
import { AnimatedCounter } from '../../components/ui/AnimatedCounter';
import { AnimatedPriceChart } from '../../components/ui/AnimatedPriceChart';
import { SkeletonCard } from '../../components/ui/SkeletonLoader';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { API } from '../../constants/api-config';
import { clearUser, getUser, AppUser } from '../../utils/auth';

const { width } = Dimensions.get('window');

export default function Dashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [user, setUser] = useState<AppUser | null>(null);
  const router = useRouter();

  const handleLogout = async () => {
    await clearUser();
    router.replace('/login');
  };

  const loadUser = async () => {
    const u = await getUser();
    setUser(u);
    return u;
  };

  const fetchDashboard = async (currentUser?: AppUser | null) => {
    try {
      const u = currentUser || user || await loadUser();
      const userId = u?.id || '00000000-0000-0000-0000-000000000000';
      const res = await fetch(API.dashboard(userId));
      const dashData = await res.json();
      if (dashData.success) {
        setData(dashData);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    const init = async () => {
      const u = await loadUser();
      fetchDashboard(u);
    };
    init();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchDashboard();
  };

  const dummyChartData = [
    { date: '1', price: 100 },
    { date: '2', price: 150 },
    { date: '3', price: 200 },
    { date: '4', price: 300 },
    { date: '5', price: 458 },
  ];

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <MeshGradientBG />
        <View style={styles.scrollContent}>
          <SkeletonCard />
          <View style={{ height: SPACING.md }} />
          <SkeletonCard />
        </View>
      </SafeAreaView>
    );
  }

  const { stats, recent_activity } = data || { stats: { total_tracked: 0, total_saved: 0, price_drops: 0, alerts: 0 }, recent_activity: [] };
  const displayName = user?.name || user?.first_name || user?.email?.split('@')[0] || 'User';

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <MeshGradientBG />
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.textPrimary} />}
      >
        <View style={[styles.header, { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }]}>
          <View>
            <Text style={styles.greeting}>Welcome back,</Text>
            <Text style={styles.nameText}>{displayName}</Text>
          </View>
          <TouchableOpacity onPress={handleLogout} style={{ padding: 8, backgroundColor: COLORS.bgCard, borderRadius: RADIUS.sm, borderWidth: 1, borderColor: COLORS.glassBorder }}>
            <Ionicons name="log-out-outline" size={20} color={COLORS.error} />
          </TouchableOpacity>
        </View>

        {/* Bento Grid layout */}
        <View style={styles.bentoGrid}>
          {/* Top Row: Left Large Box (Saved), Right Stack (Tracked & Drops) */}
          <View style={styles.bentoRow}>
            {/* Massive "Saved" Box */}
            <GlowCard glowColor={COLORS.success} style={styles.bentoBoxLarge} noPadding>
              <View style={styles.statInnerLarge}>
                <View style={[styles.iconBox, { backgroundColor: COLORS.success + '20' }]}>
                  <Ionicons name="wallet-outline" size={24} color={COLORS.success} />
                </View>
                <AnimatedCounter value={stats.total_saved} prefix="₹" decimals={0} style={[styles.statValueLarge, { color: COLORS.success }]} />
                <Text style={styles.statLabel}>Total Saved</Text>
              </View>
            </GlowCard>

            <View style={styles.bentoCol}>
              <GlowCard glowColor={COLORS.gradientPrimary[0]} style={styles.bentoBoxSmall} noPadding>
                <View style={[styles.statInner, styles.horizontalInner]}>
                  <View>
                    <Text style={styles.statLabel}>Tracked</Text>
                    <AnimatedCounter value={stats.total_tracked} style={styles.statValue} />
                  </View>
                  <Ionicons name="cube-outline" size={24} color={COLORS.gradientPrimary[0]} />
                </View>
              </GlowCard>

              <GlowCard glowColor={COLORS.gradientCool[0]} style={styles.bentoBoxSmall} noPadding>
                <View style={[styles.statInner, styles.horizontalInner]}>
                  <View>
                    <Text style={styles.statLabel}>Drops</Text>
                    <AnimatedCounter value={stats.price_drops} style={styles.statValue} />
                  </View>
                  <Ionicons name="trending-down-outline" size={24} color={COLORS.gradientCool[0]} />
                </View>
              </GlowCard>
            </View>
          </View>

          {/* Bottom Row: Wide Alerts Box */}
          <GlowCard glowColor={COLORS.gradientHot[0]} style={styles.bentoBoxWide} noPadding>
            <View style={[styles.statInner, styles.horizontalInner]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: SPACING.md }}>
                <View style={[styles.iconBox, { backgroundColor: COLORS.gradientHot[0] + '20', marginBottom: 0 }]}>
                  <Ionicons name="notifications-outline" size={20} color={COLORS.gradientHot[0]} />
                </View>
                <View>
                  <Text style={styles.statLabel}>Active Alerts</Text>
                  <Text style={styles.statSub}>Awaiting price targets</Text>
                </View>
              </View>
              <AnimatedCounter value={stats.alerts} style={styles.statValue} />
            </View>
          </GlowCard>
        </View>

        {/* Main Chart */}
        <GlowCard glowColor={COLORS.gradientAccent[0]} intensity={0.15} style={styles.chartCard} noPadding>
          <View style={styles.chartHeader}>
            <Text style={styles.sectionTitle}>Total Savings History</Text>
            <Text style={styles.chartSubTitle}>Last 30 days</Text>
          </View>
          <View style={{ marginTop: SPACING.md }}>
            <AnimatedPriceChart
              data={dummyChartData}
              width={width - SPACING.lg * 2 - 2}
              height={180}
              color={COLORS.success}
            />
          </View>
        </GlowCard>

        {/* Recent Activity */}
        <View style={styles.activitySection}>
          <Text style={styles.sectionTitle}>Recent Activity</Text>

          {recent_activity.length === 0 ? (
            <Text style={styles.emptyText}>No recent activity</Text>
          ) : (
            <View style={styles.timeline}>
              <View style={styles.timelineLine} />
              {recent_activity.map((act: any, i: number) => {
                const isDrop = act.action === 'price_drop';
                return (
                  <View key={i} style={styles.timelineItem}>
                    <View style={[styles.timelineDot, isDrop && { borderColor: COLORS.success }]} />
                    <GlowCard intensity={0.05} style={styles.activityCard} noPadding>
                      <View style={styles.activityInner}>
                        <View style={styles.activityIcon}>
                          <Ionicons
                            name={isDrop ? "trending-down" : "add-circle"}
                            size={16}
                            color={isDrop ? COLORS.success : COLORS.textPrimary}
                          />
                        </View>
                        <View style={styles.activityTextContainer}>
                          <Text style={styles.activityTitle}>{act.product}</Text>
                          <Text style={styles.activitySub}>
                            {isDrop ? `Dropped by ₹${act.drop}` : (act.message || 'Added to wishlist')}
                          </Text>
                        </View>
                        {act.timestamp && (
                          <Text style={styles.timeText}>
                            {new Date(act.timestamp).toLocaleDateString()}
                          </Text>
                        )}
                      </View>
                    </GlowCard>
                  </View>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  scrollContent: { padding: SPACING.lg, paddingBottom: 110 },
  header: { marginBottom: SPACING.lg },
  greeting: { ...FONTS.h3, color: COLORS.textSecondary, fontWeight: '400' },
  nameText: { ...FONTS.h1, color: COLORS.textPrimary },

  bentoGrid: {
    gap: SPACING.md,
    marginBottom: SPACING.xl,
  },
  bentoRow: {
    flexDirection: 'row',
    gap: SPACING.md,
  },
  bentoCol: {
    flex: 1,
    gap: SPACING.md,
  },
  bentoBoxLarge: {
    flex: 1.2,
    minHeight: 180,
  },
  bentoBoxSmall: {
    flex: 1,
    minHeight: 85,
  },
  bentoBoxWide: {
    width: '100%',
    minHeight: 70,
  },
  statInnerLarge: {
    padding: SPACING.lg,
    flex: 1,
    justifyContent: 'space-between',
  },
  statInner: {
    padding: SPACING.md,
    flex: 1,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  statLabel: {
    ...FONTS.caption,
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  statValue: {
    ...FONTS.h2,
    color: COLORS.textPrimary,
  },
  statValueLarge: {
    ...FONTS.h1,
    fontSize: 48,
    marginVertical: SPACING.xs,
  },
  horizontalInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statSub: {
    ...FONTS.caption,
    color: COLORS.textMuted,
  },

  chartCard: {
    marginBottom: SPACING.xl,
    overflow: 'hidden',
  },
  chartHeader: {
    padding: SPACING.lg,
    paddingBottom: 0,
  },
  sectionTitle: {
    ...FONTS.h3,
    color: COLORS.textPrimary,
  },
  chartSubTitle: {
    ...FONTS.caption,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  emptyText: {
    ...FONTS.body,
    color: COLORS.textMuted,
    marginTop: SPACING.sm,
  },

  activitySection: {
    marginBottom: SPACING.lg,
  },
  timeline: {
    marginTop: SPACING.md,
    paddingLeft: SPACING.md,
  },
  timelineLine: {
    position: 'absolute',
    left: SPACING.md + 7,
    top: 20,
    bottom: 20,
    width: 2,
    backgroundColor: COLORS.glassBorder,
  },
  timelineItem: {
    flexDirection: 'row',
    marginBottom: SPACING.md,
    alignItems: 'center',
  },
  timelineDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: COLORS.bgElevated,
    borderWidth: 3,
    borderColor: COLORS.textMuted,
    marginRight: SPACING.md,
    zIndex: 2,
  },
  activityCard: {
    flex: 1,
  },
  activityInner: {
    padding: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
  },
  activityIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.bgElevated,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  activityTextContainer: {
    flex: 1,
  },
  activityTitle: {
    ...FONTS.body,
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  activitySub: {
    ...FONTS.bodySmall,
    color: COLORS.textSecondary,
  },
  timeText: {
    ...FONTS.caption,
    color: COLORS.textMuted,
  },
});
