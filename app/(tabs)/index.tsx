import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity, ActivityIndicator, KeyboardAvoidingView, Platform, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../../constants/design-system';
import { MeshGradientBG } from '../../components/ui/MeshGradientBG';
import { GlowCard } from '../../components/ui/GlowCard';
import { PlatformBadge } from '../../components/ui/PlatformBadge';
import { DealSignalBadge } from '../../components/ui/DealSignalBadge';
import { LinearGradient } from 'expo-linear-gradient';
import { KineticType } from '../../components/ui/KineticType';
import { SquishButton } from '../../components/ui/SquishButton';
import { BlurView } from 'expo-blur';
import { API } from '../../constants/api-config';
import { getUser } from '../../utils/auth';

export default function SearchScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);
  const [aiPrediction, setAiPrediction] = useState<string>('');

  useEffect(() => {
    const loadUser = async () => {
      const u = await getUser();
      if (u) setUser(u);
    };
    loadUser();
  }, []);

  const dedupeProducts = (items: any[]) => {
    const seen = new Set<string>();
    return items.filter((item) => {
      const key = `${String(item?.name || item?.title || '').trim().toLowerCase()}|${String(item?.platform || '').trim().toLowerCase()}|${String(item?.url || '').trim()}`;
      if (!key || seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
  };

  const handleSearch = async (forcedQuery?: string) => {
    const searchTerm = (forcedQuery ?? query).trim();
    if (!searchTerm) return;

    if (forcedQuery && forcedQuery !== query) {
      setQuery(forcedQuery);
    }

    setLoading(true);
    setError(null);
    setAiPrediction('');

    try {
      const res = await fetch(API.analyze, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          product_name: searchTerm,
          user_email: user?.email || "guest@smartshop.ai" 
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        const detail = data?.detail || data?.error || data?.message || `Search failed (${res.status})`;
        throw new Error(detail);
      }

      const rawProducts = Array.isArray(data?.best_5_products)
        ? data.best_5_products
        : Array.isArray(data?.products_found)
          ? data.products_found
          : [];

      const uniqueProducts = dedupeProducts(rawProducts);

      if (uniqueProducts.length > 0) {
        setResults(uniqueProducts);
        if (typeof data?.ai_prediction === 'string') {
          setAiPrediction(data.ai_prediction);
        }
      } else {
        setResults([]);
        setError(data?.response || data?.detail || data?.message || 'No products found for that search.');
      }
    } catch (e: any) {
      setResults([]);
      setError(e?.message || "Failed to search. Is the server running?");
    } finally {
      setLoading(false);
    }
  };

  /** Parse price from string like "₹64,999" or number */
  const parsePrice = (price: any): string => {
    if (typeof price === 'number') return `₹${price.toLocaleString('en-IN')}`;
    if (typeof price === 'string') {
      if (price.startsWith('₹') || price.startsWith('Rs')) return price;
      return `₹${price}`;
    }
    return 'Check site';
  };

  /** Open the product URL in the browser */
  const openProductUrl = (url: string) => {
    if (url && url.startsWith('http')) {
      Linking.openURL(url);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <MeshGradientBG />
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          
          <View style={styles.hero}>
            <KineticType 
               words={["Beats", "Laptops", "Fashion", "SmartShop AI"]} 
               style={styles.heroTitle} 
               interval={3000} 
            />
            <Text style={styles.heroSub}>Find the best deals across the web, instantly.</Text>
          </View>

          {/* Search Input */}
          <GlowCard noPadding style={styles.searchContainer} glowColor={COLORS.info} intensity={0.15}>
            <View style={styles.searchInner}>
              <TouchableOpacity onPress={() => handleSearch()} disabled={loading}>
                <Ionicons name="search" size={24} color={COLORS.info} />
              </TouchableOpacity>
              <TextInput
                style={styles.input}
                placeholder="Search for laptops, phones, shoes..."
                placeholderTextColor={COLORS.textMuted}
                value={query}
                onChangeText={setQuery}
                onSubmitEditing={() => handleSearch()}
                returnKeyType="search"
                selectionColor={COLORS.info}
              />
              {query.length > 0 && (
                <TouchableOpacity onPress={() => setQuery('')}>
                  <Ionicons name="close-circle" size={20} color={COLORS.textMuted} />
                </TouchableOpacity>
              )}
            </View>
          </GlowCard>

          {/* Suggested searches */}
          {!loading && results.length === 0 && (
            <View style={styles.trendingSection}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Try These Searches</Text>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.trendingScroll}>
                {[
                  { name: 'iPhone 15 Pro', discount: 'Popular' },
                  { name: 'Sony WH-1000XM5', discount: 'Best audio' },
                  { name: 'MacBook Air M3', discount: 'Student pick' },
                ].map((item, i) => (
                  <TouchableOpacity key={i} onPress={() => handleSearch(item.name)}>
                    <GlowCard intensity={0.1} style={styles.trendingCard} noPadding>
                      <LinearGradient colors={['rgba(255,255,255,0.05)', 'transparent']} style={StyleSheet.absoluteFillObject} />
                      <View style={styles.trendingImagePlaceholder}>
                        <Ionicons name="search" size={32} color={COLORS.warning} />
                      </View>
                      <View style={styles.trendingInfo}>
                        <Text style={styles.trendingName}>{item.name}</Text>
                        <View style={styles.trendingPriceRow}>
                          <Text style={styles.trendingPrice}>Tap to search</Text>
                          <View style={styles.cyanBadge}>
                            <Text style={styles.cyanBadgeText}>{item.discount}</Text>
                          </View>
                        </View>
                      </View>
                    </GlowCard>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}

          {/* Results Area */}
          <View style={styles.resultsArea}>
            {loading ? (
              <View style={styles.centerBox}>
                <ActivityIndicator size="large" color={COLORS.gradientPrimary[0]} />
                <Text style={styles.loadingText}>🤖 AI agents scouring the web for deals...</Text>
                <Text style={styles.loadingSubtext}>Searching Amazon, Flipkart, Myntra & more</Text>
              </View>
            ) : error ? (
              <View style={styles.centerBox}>
                <Ionicons name="alert-circle-outline" size={48} color={COLORS.textMuted} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : results.length > 0 ? (
              <View style={styles.grid}>
                {/* AI Prediction Banner */}
                {aiPrediction ? (
                  <GlowCard glowColor={COLORS.gradientAccent[0]} intensity={0.25} style={styles.predictionCard}>
                    <View style={styles.predictionHeader}>
                      <Ionicons name="bulb" size={20} color={COLORS.warning} />
                      <Text style={styles.predictionTitle}>🤖 AI Buy/Wait Recommendation</Text>
                    </View>
                    <Text style={styles.predictionText}>{aiPrediction}</Text>
                  </GlowCard>
                ) : null}

                <View style={styles.filterRow}>
                  {['All', 'Price: Low', 'Rating', 'Deals'].map((f) => (
                    <TouchableOpacity key={f} style={[styles.filterChip, f === 'All' && styles.filterChipActive]}>
                      <Text style={[styles.filterText, f === 'All' && styles.filterTextActive]}>{f}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
                
                {results.map((item, idx) => (
                  <GlowCard key={idx} intensity={0.2} style={styles.resultCard} glowColor={COLORS.info}>
                    <BlurView intensity={10} tint="dark" style={StyleSheet.absoluteFillObject} />
                    <View style={styles.cardTop}>
                      <View style={styles.resImgPlaceholder}>
                         <Ionicons name="image-outline" size={24} color={COLORS.textMuted} />
                      </View>
                      <View style={{flex:1}}>
                        <Text style={styles.productName} numberOfLines={2}>{item.name || item.title}</Text>
                        <View style={styles.platformRow}>
                          <PlatformBadge platform={item.platform} />
                          {item.rating && item.rating !== 'N/A' && (
                            <View style={styles.ratingRow}>
                              <Ionicons name="star" size={12} color={COLORS.warning} />
                              <Text style={styles.ratingText}>{item.rating}</Text>
                            </View>
                          )}
                        </View>
                      </View>
                    </View>

                    <View style={styles.priceRow}>
                      <View style={styles.cyanPriceBadge}>
                        <Text style={styles.cyanPriceText}>{parsePrice(item.price)}</Text>
                      </View>
                      {item.deal_signal && (
                        <DealSignalBadge label={item.deal_signal} compact />
                      )}
                    </View>

                    <View style={styles.actionsRow}>
                      <SquishButton 
                        style={styles.trackBtn} 
                        onPress={() => {
                          const cleanPrice = typeof item.price === 'number' 
                            ? String(item.price) 
                            : String(item.price || '').replace(/[^0-9]/g, '') || '0';
                          router.push({ 
                            pathname: "/track" as any, 
                            params: { 
                              product_name: item.name || item.title, 
                              platform: item.platform || 'Amazon', 
                              price: cleanPrice 
                            } 
                          });
                        }}
                      >
                        <Ionicons name="heart-outline" size={18} color={COLORS.textPrimary} />
                        <Text style={styles.trackText}>Wishlist</Text>
                      </SquishButton>

                      {item.url ? (
                        <SquishButton style={styles.buyBtn} onPress={() => openProductUrl(item.url)}>
                          <LinearGradient
                            colors={COLORS.gradientCool}
                            style={StyleSheet.absoluteFillObject}
                            start={{x:0, y:0}} end={{x:1, y:1}}
                          />
                          <Text style={styles.buyText}>Buy Now</Text>
                        </SquishButton>
                      ) : (
                        <SquishButton style={styles.buyBtn} onPress={() => router.push({ pathname: "/compare" as any, params: { product_name: item.name || item.title } })}>
                          <LinearGradient
                            colors={COLORS.gradientPrimary}
                            style={StyleSheet.absoluteFillObject}
                            start={{x:0, y:0}} end={{x:1, y:1}}
                          />
                          <Text style={styles.buyText}>Compare</Text>
                        </SquishButton>
                      )}
                    </View>
                  </GlowCard>
                ))}
              </View>
            ) : (
              <View style={styles.emptyState}>
                <View style={[styles.iconBox, SHADOWS.glow(COLORS.gradientPrimary[0], 0.2)]}>
                  <Ionicons name="sparkles" size={40} color={COLORS.gradientPrimary[0]} />
                </View>
                <Text style={styles.emptyTitle}>What are you looking for?</Text>
                <Text style={styles.emptySub}>Try searching for iPhone 15 Pro, Sony WH-1000XM5, or Nike Air Force 1.</Text>
              </View>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  scrollContent: { padding: SPACING.lg, paddingBottom: 120 },
  hero: { marginTop: SPACING.xl, marginBottom: SPACING.xl, alignItems: 'center' },
  heroTitle: { ...FONTS.h1, color: COLORS.textPrimary, textAlign: 'center', marginBottom: SPACING.sm },
  heroSub: { ...FONTS.body, color: COLORS.textSecondary, textAlign: 'center', maxWidth: '80%' },
  
  searchContainer: { zIndex: 10 },
  searchInner: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: SPACING.md, height: 56, gap: SPACING.sm },
  input: { flex: 1, ...FONTS.body, color: COLORS.textPrimary, height: '100%' },
  
  resultsArea: { marginTop: SPACING.md },
  centerBox: { alignItems: 'center', justifyContent: 'center', height: 300 },
  loadingText: { ...FONTS.body, color: COLORS.textSecondary, marginTop: SPACING.md },
  loadingSubtext: { ...FONTS.caption, color: COLORS.textMuted, marginTop: SPACING.xs },
  errorText: { ...FONTS.body, color: COLORS.textMuted, marginTop: SPACING.md, textAlign: 'center' },
  
  trendingSection: { marginTop: SPACING.xl, marginBottom: SPACING.md },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.md },
  sectionTitle: { ...FONTS.h3, color: COLORS.textPrimary },
  viewAll: { ...FONTS.caption, color: COLORS.info },
  trendingScroll: { gap: SPACING.md },
  trendingCard: { width: 160, height: 200, overflow: 'hidden' },
  trendingImagePlaceholder: { height: 100, backgroundColor: COLORS.bgElevated, alignItems: 'center', justifyContent: 'center' },
  trendingInfo: { padding: SPACING.sm, flex: 1, justifyContent: 'space-between' },
  trendingName: { ...FONTS.bodySmall, color: COLORS.textPrimary, fontWeight: '600' },
  trendingPriceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  trendingPrice: { ...FONTS.caption, color: COLORS.textSecondary },
  cyanBadge: { backgroundColor: COLORS.info + '20', paddingHorizontal: 4, paddingVertical: 2, borderRadius: 4, borderWidth: 1, borderColor: COLORS.info },
  cyanBadgeText: { fontSize: 10, color: COLORS.info, fontWeight: 'bold' },

  // AI Prediction
  predictionCard: { marginBottom: SPACING.lg },
  predictionHeader: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: SPACING.sm },
  predictionTitle: { ...FONTS.body, color: COLORS.textPrimary, fontWeight: '700' },
  predictionText: { ...FONTS.bodySmall, color: COLORS.textSecondary, lineHeight: 22 },

  filterRow: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.lg },
  filterChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: RADIUS.pill, backgroundColor: COLORS.bgGlass, borderWidth: 1, borderColor: COLORS.glassBorder },
  filterChipActive: { backgroundColor: COLORS.info, borderColor: COLORS.info },
  filterText: { ...FONTS.caption, color: COLORS.textSecondary },
  filterTextActive: { color: '#FFF', fontWeight: 'bold' },

  emptyState: { alignItems: 'center', marginTop: 40 },
  iconBox: { width: 80, height: 80, borderRadius: 40, backgroundColor: COLORS.bgCard, borderWidth: 1, borderColor: COLORS.glassBorder, alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.lg },
  emptyTitle: { ...FONTS.h3, color: COLORS.textPrimary, marginBottom: SPACING.sm },
  emptySub: { ...FONTS.bodySmall, color: COLORS.textSecondary, textAlign: 'center', maxWidth: 280, lineHeight: 22 },
  
  grid: { gap: SPACING.md },
  
  resultCard: { marginBottom: SPACING.sm, overflow: 'hidden' },
  cardTop: { flexDirection: 'row', gap: SPACING.md, marginBottom: SPACING.md },
  resImgPlaceholder: { width: 50, height: 50, borderRadius: 8, backgroundColor: COLORS.bgElevated, alignItems: 'center', justifyContent: 'center' },
  productName: { ...FONTS.body, fontFamily: 'SpaceGrotesk_600SemiBold', color: COLORS.textPrimary, marginBottom: 4 },
  platformRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingText: { ...FONTS.caption, color: COLORS.warning, fontWeight: 'bold' },
  
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.lg },
  cyanPriceBadge: { backgroundColor: COLORS.info + '25', paddingHorizontal: 12, paddingVertical: 6, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.info },
  cyanPriceText: { ...FONTS.priceSm, color: COLORS.info },
  
  actionsRow: { flexDirection: 'row', gap: SPACING.md },
  trackBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 12, borderRadius: RADIUS.md, backgroundColor: COLORS.bgGlass, borderWidth: 1, borderColor: COLORS.glassBorder },
  trackText: { ...FONTS.button, color: COLORS.textPrimary },
  buyBtn: { flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: RADIUS.md, overflow: 'hidden', paddingVertical: 12 },
  buyText: { ...FONTS.button, color: '#FFF' },
});