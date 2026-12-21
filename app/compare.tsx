import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, Animated, TouchableOpacity, ActivityIndicator, Linking, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { PAGE_WIDTH, COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../constants/design-system';
import { MeshGradientBG } from '../components/ui/MeshGradientBG';
import { GlowCard } from '../components/ui/GlowCard';
import { AdviceCard } from '../components/ui/AdviceCard';
import { AffiliateNote } from '../components/ui/AffiliateNote';
import { PlatformBadge } from '../components/ui/PlatformBadge';
import { SquishButton } from '../components/ui/SquishButton';
import { useAdvice } from '../hooks/useAdvice';
import { productsAPI } from '../utils/api';
import { smallPicture } from '../utils/pictures';

const ProductPicture: React.FC<{ uri?: string | null }> = ({ uri }) => uri ? (
  <Image source={{ uri: smallPicture(uri) }} style={styles.productImg} resizeMode="contain" />
) : (
  <View style={[styles.productImg, styles.noPicture]}>
    <Ionicons name="image-outline" size={24} color={COLORS.textMuted} />
  </View>
);

export default function CompareScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const productName = String(params.product_name || "Search a product first");

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any[]>([]);
  const { advice, loadAdvice } = useAdvice();
  const [error, setError] = useState<string | null>(null);

  // Pulse animation for the Best Deal card
  const pulseAnim = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    fetchComparison();

    // Start pulsing animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1, duration: 1500, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 0.4, duration: 1500, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const fetchComparison = async () => {
    try {
      const result = await productsAPI.search(productName);
      
      if (result.best_5_products && result.best_5_products.length > 0) {
        // Only prices of the same model and storage say which store is cheaper
        const offers = result.best_5_products.filter((item: any) => item.in_stock !== false && item.same_model !== false);
        const comparison = offers.map((item: any) => {
          const price = typeof item.price === 'number' ? item.price :
            parseFloat(String(item.price).replace(/[₹,\s]/g, '')) || 0;
          return {
            platform: item.platform || 'Web',
            price: price,
            rating: parseFloat(String(item.rating || '0').replace('★', '')) || 0,
            url: item.url || '',
            buy_url: item.buy_url || item.url || '',
            name: item.name || item.title || productName,
            image_url: item.image_url,
            saved: Boolean(item.saved),
          };
        }).filter((item: any) => item.price > 0)
          .sort((a: any, b: any) => a.price - b.price);
        
        setData(comparison);
        loadAdvice(result); // Not awaited, so the prices appear now
      } else {
        setError('No products found for comparison.');
      }
    } catch (e: any) {
      setError(e?.message || 'We could not load the comparison. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <MeshGradientBG />
        <View style={styles.header}>
          <SquishButton onPress={() => router.back()} style={styles.backBtn} accessibilityLabel="Go back">
            <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
          </SquishButton>
          <Text style={styles.headerTitle} numberOfLines={1}>Compare Prices</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={styles.centerBox} accessibilityRole="alert">
          <ActivityIndicator size="large" color={COLORS.gradientPrimary[0]} />
          <Text style={{ color: COLORS.textSecondary, ...FONTS.body, marginTop: SPACING.md }}>
            Checking prices on the stores...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || data.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <MeshGradientBG />
        <View style={styles.header}>
          <SquishButton onPress={() => router.back()} style={styles.backBtn} accessibilityLabel="Go back">
            <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
          </SquishButton>
          <Text style={styles.headerTitle} numberOfLines={1}>Compare Prices</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={styles.centerBox} accessibilityRole="alert">
          <Ionicons name="alert-circle-outline" size={48} color={COLORS.textMuted} />
          <Text style={styles.errorText}>{error || 'We found no price to compare for this product.'}</Text>
        </View>
      </SafeAreaView>
    );
  }

  const bestDeal = data[0];
  const maxPrice = Math.max(...data.map(d => d.price));
  const platformCount = new Set(data.map(d => d.platform)).size;

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <MeshGradientBG />

      {/* Header */}
      <View style={styles.header}>
        <SquishButton onPress={() => router.back()} style={styles.backBtn} accessibilityLabel="Go back">
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </SquishButton>
        <Text style={styles.headerTitle} numberOfLines={1}>Compare Prices</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.productTitle}>{productName}</Text>
        <Text style={styles.sameModelNote}>The same model and storage. Only the colour may differ.</Text>

        {/* BIG PULSING BEST DEAL CARD */}
        <Text style={styles.sectionTitle}>🏆 Best Deal Available</Text>
        <Animated.View style={{ transform: [{ scale: pulseAnim.interpolate({ inputRange: [0.4, 1], outputRange: [0.98, 1.02] }) }] }}>
          <GlowCard
            glowColor={COLORS.genuineBargain}
            intensity={0.4}
            style={styles.bestDealCard}
          >
            <View style={styles.offerRow}>
              <ProductPicture uri={bestDeal.image_url} />
              <Text style={styles.offerName} numberOfLines={2}>{bestDeal.name}</Text>
            </View>
            <View style={styles.bestDealRow}>
              <View>
                <View style={styles.row}>
                  <PlatformBadge platform={bestDeal.platform} size="md" />
                  <Text style={styles.bestPlatformName}>{bestDeal.platform}</Text>
                </View>
                <View style={styles.bestPriceBox}>
                  <Text style={styles.bestPrice}>₹{bestDeal.price.toLocaleString('en-IN')}</Text>
                </View>
              </View>

              <SquishButton style={styles.buyNowBtn} accessibilityRole="link" onPress={() => {
                if (bestDeal.buy_url) Linking.openURL(bestDeal.buy_url);
              }}>
                <LinearGradient
                  colors={COLORS.gradientSuccess}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                  style={StyleSheet.absoluteFillObject}
                />
                <Text style={styles.buyNowText}>View on {bestDeal.platform}</Text>
                <Ionicons name="open-outline" size={18} color="#FFF" />
              </SquishButton>
            </View>
            <View style={[styles.badgeLine, { backgroundColor: COLORS.genuineBargain + '30' }]}>
              <Ionicons name="sparkles" size={14} color={COLORS.genuineBargain} />
              <Text style={[styles.badgeLineText, { color: COLORS.genuineBargain }]}>
                {data.length === 1 ? 'The only price we found for this model'
                  : data.every((item) => item.price === bestDeal.price) ? `All ${data.length} prices are the same`
                  : `Lowest of ${data.length} prices from ${platformCount === 1 ? bestDeal.platform : `${platformCount} stores`}`}
              </Text>
            </View>
          </GlowCard>
        </Animated.View>

        <AdviceCard title="AI Recommendation" advice={advice} />

        {/* HORIZONTAL BAR CHART COMPARISON */}
        <Text style={[styles.sectionTitle, { marginTop: SPACING.xxl }]}>📊 Price Breakdown</Text>
        <GlowCard noPadding intensity={0.1}>
          <View style={styles.chartContainer}>
            {data.map((item, index) => {
              const widthPercent = Math.max((item.price / maxPrice) * 100, 20);
              const isBest = item.price === bestDeal.price;

              return (
                <TouchableOpacity key={index} onPress={() => { if (item.buy_url) Linking.openURL(item.buy_url); }} activeOpacity={0.7} accessibilityRole="link">
                  <View style={styles.offerRow}>
                    <ProductPicture uri={item.image_url} />
                    <Text style={styles.offerName} numberOfLines={2}>{item.name}</Text>
                  </View>
                  <View style={styles.chartRow}>
                    <View style={styles.chartPlatformInfo}>
                      <PlatformBadge platform={item.platform} />
                      <Text style={styles.chartPlatformText} numberOfLines={1}>{item.platform}</Text>
                    </View>

                    <View style={styles.barTrack}>
                      <Animated.View style={[styles.barFill, { width: `${widthPercent}%` }]}>
                        <LinearGradient
                          colors={isBest ? COLORS.gradientSuccess : COLORS.gradientPrimary}
                          start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                          style={StyleSheet.absoluteFillObject}
                        />
                        <Text style={styles.barPriceText}>₹{item.price.toLocaleString('en-IN')}</Text>
                      </Animated.View>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        </GlowCard>
        {data.some((item) => item.saved) && (
          <Text style={styles.savedNote}>Some prices were checked earlier. Open the store to confirm them.</Text>
        )}
        <AffiliateNote items={data} />

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  savedNote: { ...FONTS.caption, color: COLORS.textSecondary, textAlign: 'center', marginTop: SPACING.md },
  container: { flex: 1, backgroundColor: COLORS.bg },
  centerBox: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: SPACING.xl },
  errorText: { ...FONTS.body, color: COLORS.textSecondary, textAlign: 'center', marginTop: SPACING.md },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderColor: COLORS.glassBorder,
    backgroundColor: COLORS.bgGlass,
  },
  backBtn: {
    width: 40, height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.bgElevated,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
  },
  headerTitle: { ...FONTS.h3, color: COLORS.textPrimary, flex: 1, textAlign: 'center' },

  scrollContent: { ...PAGE_WIDTH, padding: SPACING.lg, paddingBottom: 100 },
  productTitle: { ...FONTS.h2, color: COLORS.textPrimary },
  sameModelNote: { ...FONTS.bodySmall, color: COLORS.textSecondary, marginTop: SPACING.xs, marginBottom: SPACING.lg },
  offerRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md, marginBottom: SPACING.sm },
  offerName: { ...FONTS.bodySmall, flex: 1, color: COLORS.textPrimary },
  productImg: { width: 48, height: 48, borderRadius: RADIUS.sm, backgroundColor: '#FFF' },
  noPicture: { backgroundColor: COLORS.bgElevated, alignItems: 'center', justifyContent: 'center' },
  sectionTitle: { ...FONTS.h3, color: COLORS.textPrimary, marginBottom: SPACING.md },

  bestDealCard: {
    marginBottom: SPACING.lg,
  },
  bestDealRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    gap: SPACING.md,
    marginBottom: SPACING.md,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: SPACING.sm },
  bestPlatformName: { ...FONTS.h3, color: COLORS.textPrimary },
  bestPriceBox: { flexDirection: 'row', alignItems: 'flex-end', gap: SPACING.sm },
  bestPrice: { ...FONTS.h1, color: COLORS.genuineBargain, lineHeight: 38 },

  buyNowBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.full,
    gap: SPACING.xs,
    overflow: 'hidden',
  },
  buyNowText: { ...FONTS.button, color: '#FFF' },

  badgeLine: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.sm,
    borderRadius: RADIUS.sm,
    gap: 6,
  },
  badgeLineText: { ...FONTS.caption },

  chartContainer: {
    padding: SPACING.lg,
    gap: SPACING.lg,
  },
  chartRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  chartPlatformInfo: {
    width: 100,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  chartPlatformText: {
    ...FONTS.caption,
    color: COLORS.textSecondary,
    flex: 1,
  },
  barTrack: {
    flex: 1,
    height: 32,
    backgroundColor: COLORS.bgElevated,
    borderRadius: RADIUS.sm,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
  },
  barFill: {
    height: '100%',
    borderRadius: RADIUS.sm,
    justifyContent: 'center',
    paddingLeft: SPACING.sm,
    overflow: 'hidden',
  },
  barPriceText: {
    ...FONTS.caption,
    color: '#FFF',
    fontFamily: 'Inter_700Bold',
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
    zIndex: 10,
  },
});
