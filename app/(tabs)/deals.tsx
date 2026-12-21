import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, Image, TouchableOpacity, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { PAGE_WIDTH, COLORS, FONTS, SPACING, RADIUS } from '../../constants/design-system';
import { MeshGradientBG } from '../../components/ui/MeshGradientBG';
import { GlowCard } from '../../components/ui/GlowCard';
import { DealSignalBadge } from '../../components/ui/DealSignalBadge';
import { AffiliateNote } from '../../components/ui/AffiliateNote';
import { PlatformBadge } from '../../components/ui/PlatformBadge';
import { SkeletonCard } from '../../components/ui/SkeletonLoader';
import { SquishButton } from '../../components/ui/SquishButton';
import { LoadError, describeLoadError } from '../../components/ui/LoadError';
import { API } from '../../constants/api-config';
import { smallPicture } from '../../utils/pictures';

export default function Deals() {
  const [deals, setDeals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const fetchDeals = async () => {
    try {
      const res = await fetch(API.deals);
      if (!res.ok) throw new Error(`Deals request failed (${res.status})`);
      const data = await res.json();
      setDeals(data.deals || []);
      setLoadError(null);
    } catch (error) {
      console.error("Failed to fetch deals:", error);
      setLoadError(describeLoadError(error, 'the deals'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDeals();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchDeals();
  };

  const renderContent = () => {
    if (loading) {
      return (
        <View style={styles.grid}>
          <SkeletonCard />
          <SkeletonCard />
        </View>
      );
    }

    if (deals.length === 0 && loadError) return null;  // The error is shown above

    if (deals.length === 0) {
      return (
        <View style={styles.emptyState}>
          <Ionicons name="flame-outline" size={64} color={COLORS.textMuted} />
          <Text style={styles.emptyText}>No price drops right now</Text>
          <Text style={styles.emptySub}>Please check again tomorrow, or search for a product.</Text>
        </View>
      );
    }

    return (
      <View style={styles.grid}>
        {deals.map((deal) => {
          const isGenuine = deal.deal_signal === 'GENUINE_BARGAIN';
          const isFake = deal.deal_signal === 'FAKE_DISCOUNT';
          const glowCol = isGenuine ? COLORS.genuineBargain : isFake ? COLORS.fakeDiscount : COLORS.normalPrice;

          return (
            <GlowCard key={deal.id} glowColor={glowCol} intensity={isGenuine ? 0.3 : 0.1}>
              <View style={styles.cardTopArea}>
                <DealSignalBadge label={deal.deal_signal} />
                <View style={styles.discountBadge}>
                  <Text style={styles.discountText}>-{deal.discount_percent}%</Text>
                </View>
              </View>

              <View style={styles.productInfo}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.productName} numberOfLines={2}>{deal.name}</Text>
                  <View style={styles.row}>
                    <PlatformBadge platform={deal.platform} />
                    <Text style={styles.brandText}>{deal.brand}</Text>
                  </View>
                  {deal.other_options > 0 && (
                    <Text style={styles.optionsText}>
                      {deal.other_options} more {deal.other_options === 1 ? 'colour or size' : 'colours or sizes'} also dropped
                    </Text>
                  )}
                </View>
                {deal.image_url && (
                  <Image source={{ uri: smallPicture(deal.image_url) }} style={styles.productImg} resizeMode="contain" />
                )}
              </View>

              <View style={styles.priceSection}>
                <View>
                  <Text style={styles.originalPrice}>₹{deal.original_price?.toLocaleString()}</Text>
                  <Text style={[styles.currentPrice, isGenuine && { color: COLORS.genuineBargain }]}>
                    ₹{deal.current_price?.toLocaleString()}
                  </Text>
                </View>
                
                <SquishButton style={styles.grabButton} accessibilityRole="link" onPress={() => { if (deal.product_url) Linking.openURL(deal.buy_url || deal.product_url); }}>
                  <LinearGradient
                    colors={isGenuine ? COLORS.gradientSuccess : COLORS.gradientPrimary}
                    style={StyleSheet.absoluteFillObject}
                    start={{x: 0, y: 0}}
                    end={{x: 1, y: 1}}
                  />
                  <Text style={styles.grabText}>View on {deal.platform}</Text>
                  <Ionicons name="arrow-forward" size={16} color="#FFF" />
                </SquishButton>
              </View>

              {deal.deal_message && (
                <View style={[styles.messageBox, { backgroundColor: glowCol + '15', borderColor: glowCol + '30' }]}>
                  <Text style={[styles.messageText, { color: glowCol }]}>{deal.deal_message}</Text>
                </View>
              )}
            </GlowCard>
          );
        })}
        <AffiliateNote items={deals} />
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
          <Text style={styles.title}>🔥 Hot Deals</Text>
        </View>

        {loadError && !loading ? <LoadError message={loadError} onRetry={onRefresh} /> : null}
        {renderContent()}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  scrollContent: {
    ...PAGE_WIDTH,
    padding: SPACING.lg,
    paddingBottom: 100, // space for tab bar
  },
  header: {
    marginBottom: SPACING.xl,
  },
  title: {
    ...FONTS.h1,
    color: COLORS.textPrimary,
  },
  grid: {
    gap: SPACING.lg,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 300,
  },
  emptyText: {
    ...FONTS.h2,
    color: COLORS.textPrimary,
    marginTop: SPACING.lg,
  },
  emptySub: {
    ...FONTS.bodySmall,
    color: COLORS.textSecondary,
    marginTop: SPACING.sm,
  },
  cardTopArea: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  discountBadge: {
    backgroundColor: COLORS.gradientHot[0] + '30',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.gradientHot[0],
  },
  discountText: {
    ...FONTS.badge,
    color: COLORS.gradientHot[0],
    fontSize: 12,
  },
  productInfo: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.lg,
  },
  productName: {
    ...FONTS.h3,
    color: COLORS.textPrimary,
    marginBottom: SPACING.xs,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  brandText: {
    ...FONTS.caption,
    color: COLORS.textSecondary,
  },
  optionsText: {
    ...FONTS.caption,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
  },
  productImg: {
    width: 60,
    height: 60,
    borderRadius: RADIUS.md,
    backgroundColor: '#FFF',
  },
  priceSection: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    gap: SPACING.md,
    borderTopWidth: 1,
    borderColor: COLORS.glassBorder,
    paddingTop: SPACING.md,
  },
  originalPrice: {
    ...FONTS.bodySmall,
    color: COLORS.textMuted,
    textDecorationLine: 'line-through',
  },
  currentPrice: {
    ...FONTS.price,
    color: COLORS.textPrimary,
    marginTop: -4,
  },
  grabButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.full,
    gap: SPACING.xs,
    overflow: 'hidden',
  },
  grabText: {
    ...FONTS.button,
    color: '#FFF',
  },
  messageBox: {
    marginTop: SPACING.md,
    padding: SPACING.sm,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
  },
  messageText: {
    ...FONTS.caption,
  },
});
