import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity, ActivityIndicator, KeyboardAvoidingView, Platform, Linking, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { PAGE_WIDTH, COLORS, FONTS, SPACING, RADIUS } from '../../constants/design-system';
import { MeshGradientBG } from '../../components/ui/MeshGradientBG';
import { GlowCard } from '../../components/ui/GlowCard';
import { AdviceCard } from '../../components/ui/AdviceCard';
import { AffiliateNote } from '../../components/ui/AffiliateNote';
import { DealSignalBadge } from '../../components/ui/DealSignalBadge';
import { PlatformBadge } from '../../components/ui/PlatformBadge';
import { LinearGradient } from 'expo-linear-gradient';
import { KineticType } from '../../components/ui/KineticType';
import { Skeleton } from '../../components/ui/SkeletonLoader';
import { SquishButton } from '../../components/ui/SquishButton';
import { BlurView } from 'expo-blur';
import { API } from '../../constants/api-config';
import { useAdvice } from '../../hooks/useAdvice';
import { productsAPI } from '../../utils/api';
import { getUser } from '../../utils/auth';
import { smallPicture } from '../../utils/pictures';

const SORT_OPTIONS = ['Best choice', 'Price: Low', 'Rating'] as const;
type SortOption = (typeof SORT_OPTIONS)[number];

const sortResults = (items: any[], sortBy: SortOption): any[] => {
  if (sortBy === 'Price: Low') {
    return [...items].sort((a, b) => (a.price_value ?? Infinity) - (b.price_value ?? Infinity));
  }
  if (sortBy === 'Rating') {
    return [...items].sort((a, b) => (parseFloat(b.rating) || 0) - (parseFloat(a.rating) || 0));
  }
  return items;
};

const describeAge = (checkedAt: string): string => {
  const hours = Math.max(1, Math.round((Date.now() - new Date(checkedAt).getTime()) / 3600000));
  return `Price checked ${hours} ${hours === 1 ? 'hour' : 'hours'} ago. Open the store to confirm it.`;
};

export default function SearchScreen() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);
  const { advice, loadAdvice, clearAdvice } = useAdvice();
  const latestSearch = useRef(0);
  const shownSearch = useRef(''); // The search box may already hold other words than the results
  const [otherStores, setOtherStores] = useState<any[]>([]);
  const [isExact, setIsExact] = useState(true); // False when the results are only similar products
  const [sortBy, setSortBy] = useState<SortOption>('Best choice');
  const [suggestions, setSuggestions] = useState<any[] | null>(null); // null until the server answers

  useEffect(() => {
    const loadSuggestions = async () => {
      try {
        const res = await fetch(API.suggestions);
        if (!res.ok) throw new Error(`Suggestions request failed (${res.status})`);
        setSuggestions((await res.json()).suggestions || []);
      } catch (error) {
        console.warn('Could not load the suggestions:', error);
        setSuggestions([]); // Suggest nothing rather than a search that finds nothing
      }
    };
    loadSuggestions();
  }, []);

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

    const thisSearch = ++latestSearch.current;
    setLoading(true);
    setError(null);
    clearAdvice();
    setOtherStores([]);
    setSortBy('Best choice');

    try {
      const data = await productsAPI.search(searchTerm);
      if (thisSearch !== latestSearch.current) return; // The customer has searched again

      const links: any[] = Array.isArray(data?.other_store_links) ? data.other_store_links : [];
      setOtherStores(links);
      setIsExact(data?.exact_match !== false);

      const rawProducts = Array.isArray(data?.best_5_products)
        ? data.best_5_products
        : Array.isArray(data?.products_found)
          ? data.products_found
          : [];

      const uniqueProducts = dedupeProducts(rawProducts);

      if (uniqueProducts.length > 0) {
        setResults(uniqueProducts);
        shownSearch.current = searchTerm;
        loadAdvice(data); // Not awaited, so the products appear now
      } else {
        setResults([]);
        if (!links.some((link) => link.exact)) {
          setError(`We did not find “${searchTerm}” in the stores. Check the spelling, or try another product.`);
        }
      }
    } catch (e: any) {
      if (thisSearch !== latestSearch.current) return;
      setResults([]);
      setError(e?.message || "Failed to search. Is the server running?");
    } finally {
      if (thisSearch === latestSearch.current) setLoading(false);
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

  // Once the customer has searched, the results need the space more than the welcome text.
  const showWelcome = !loading && !error && results.length === 0 && otherStores.length === 0;
  const notice = error ?? (results.length > 0 && !isExact
    ? `We did not find “${shownSearch.current}” itself. These are the closest products.`
    : null);
  const bestChoice = results[0];
  const sameModel = results.filter((item) => item.same_model !== false);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <MeshGradientBG />
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          
          {showWelcome && (
            <View style={styles.hero}>
              <KineticType 
                 words={["Beats", "Laptops", "Fashion", "SmartShop AI"]} 
                 style={styles.heroTitle} 
                 interval={3000} 
              />
              <Text style={styles.heroSub}>See the real store price, and whether to buy now or wait.</Text>
            </View>
          )}

          {/* Search Input */}
          <GlowCard noPadding style={styles.searchContainer} glowColor={COLORS.info} intensity={0.15}>
            <View style={styles.searchInner}>
              <TouchableOpacity onPress={() => handleSearch()} disabled={loading} accessibilityRole="button" accessibilityLabel="Search">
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
                <TouchableOpacity onPress={() => setQuery('')} accessibilityRole="button" accessibilityLabel="Clear search">
                  <Ionicons name="close-circle" size={20} color={COLORS.textMuted} />
                </TouchableOpacity>
              )}
            </View>
          </GlowCard>

          {!loading && notice ? (
            <View style={styles.notice} accessibilityRole="alert">
              <Ionicons name="alert-circle-outline" size={20} color={COLORS.warning} />
              <View style={styles.noticeBody}>
                <Text style={styles.noticeText}>{notice}</Text>
                {error && /log in/i.test(error) && ( // The server asks for it when too many people share one connection
                  <TouchableOpacity onPress={() => { setError(null); router.push('/login'); }} accessibilityRole="link">
                    <Text style={styles.noticeLink}>Log in</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          ) : null}

          {/* Results Area */}
          <View style={styles.resultsArea}>
            {loading ? (
              <View style={styles.centerBox} accessibilityRole="alert">
                {/* An alert, so screen readers say that the search has started */}
                <ActivityIndicator size="large" color={COLORS.gradientPrimary[0]} />
                <Text style={styles.loadingText}>Searching the stores live...</Text>
                <Text style={styles.loadingSubtext}>We read each price on the store’s own page</Text>
              </View>
            ) : results.length > 0 ? (
              <View style={styles.grid}>
                <View style={styles.filterRow}>
                  {SORT_OPTIONS.map((option) => (
                    <TouchableOpacity
                      key={option}
                      onPress={() => setSortBy(option)}
                      style={[styles.filterChip, option === sortBy && styles.filterChipActive]}
                      accessibilityRole="button"
                      accessibilityState={{ selected: option === sortBy }}
                      // Browsers ignore "selected" on a button, so the web reads "pressed" instead
                      aria-pressed={option === sortBy}
                    >
                      <Text style={[styles.filterText, option === sortBy && styles.filterTextActive]}>{option}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
                
                {sortResults(results, sortBy).map((item, idx) => (
                  <React.Fragment key={item.url || idx}>
                    <GlowCard intensity={0.2} style={styles.resultCard} glowColor={COLORS.info}>
                      <BlurView intensity={10} tint="dark" style={StyleSheet.absoluteFillObject} />
                      {item.best_choice ? (
                        <View style={styles.bestBadge}>
                          <Ionicons name="trophy" size={14} color={COLORS.warning} />
                          <Text style={styles.bestText}>Best choice</Text>
                        </View>
                      ) : null}
                      <View style={styles.cardTop}>
                        {item.image_url ? (
                          <Image source={{ uri: smallPicture(item.image_url) }} style={styles.resImg} resizeMode="contain" />
                        ) : (
                          <View style={styles.resImgPlaceholder}>
                            <Ionicons name="image-outline" size={24} color={COLORS.textMuted} />
                          </View>
                        )}
                        <View style={{flex:1}}>
                          <Text style={styles.productName} numberOfLines={2}>{item.name || item.title}</Text>
                          <View style={styles.platformRow}>
                            <View style={styles.storeRow}>
                              <PlatformBadge platform={item.platform} />
                              <Text style={styles.storeText}>{item.platform}</Text>
                            </View>
                            {item.rating && item.rating !== 'N/A' && (
                              <View style={styles.ratingRow}>
                                <Ionicons name="star" size={12} color={COLORS.warning} />
                                <Text style={styles.ratingText}>{parseFloat(item.rating)}</Text>
                              </View>
                            )}
                          </View>
                        </View>
                      </View>

                      <View style={styles.priceRow}>
                        <View style={styles.cyanPriceBadge}>
                          <Text style={styles.cyanPriceText}>{parsePrice(item.price)}</Text>
                        </View>
                        <Text style={[styles.stockText, item.in_stock === false && { color: COLORS.error }]}>
                          {item.in_stock === false ? 'Out of stock' : 'In stock'}
                        </Text>
                      </View>

                      {item.drop_message ? (
                        <View style={styles.dealRow}>
                          <Ionicons name="trending-down" size={16} color={COLORS.success} />
                          <Text style={[styles.dealText, styles.dropText]}>{item.drop_message}</Text>
                        </View>
                      ) : null}

                      {item.saved && item.checked_at ? (
                        <View style={styles.dealRow}>
                          <Ionicons name="time-outline" size={14} color={COLORS.warning} />
                          <Text style={styles.dealText}>{describeAge(item.checked_at)}</Text>
                        </View>
                      ) : null}

                      {item.score_reason ? (
                        <View style={styles.dealRow}>
                          <Text style={styles.scoreText}>{item.score}/100</Text>
                          <Text style={styles.dealText}>{item.score_reason}</Text>
                        </View>
                      ) : null}

                      {item.deal_message ? (
                        <View style={styles.dealRow}>
                          {item.deal_signal !== 'INSUFFICIENT_DATA' && <DealSignalBadge label={item.deal_signal} compact />}
                          <Text style={styles.dealText}>{item.deal_message}</Text>
                        </View>
                      ) : null}

                      <View style={styles.actionsRow}>
                        <SquishButton 
                          style={styles.trackBtn} 
                          onPress={() => {
                            router.push({
                              pathname: "/track" as any,
                              params: {
                                product_name: item.name || item.title,
                                platform: item.platform,
                                price: String(item.price_value || ''),
                                product_url: item.url,
                              },
                            });
                          }}
                          accessibilityLabel={`Add ${item.name || item.title} to wishlist`}
                        >
                          <Ionicons name="heart-outline" size={18} color={COLORS.textPrimary} />
                          <Text style={styles.trackText}>Wishlist</Text>
                        </SquishButton>

                        {item.url ? (
                          <SquishButton style={styles.buyBtn} onPress={() => openProductUrl(item.buy_url || item.url)} accessibilityRole="link">
                            <LinearGradient
                              colors={COLORS.gradientCool}
                              style={StyleSheet.absoluteFillObject}
                              start={{x:0, y:0}} end={{x:1, y:1}}
                            />
                            <Text style={styles.buyText}>View on {item.platform}</Text>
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
                    {/* The advice is about the best choice, so it stays with that card */}
                    {item === bestChoice && <AdviceCard title="AI Buy/Wait Recommendation" advice={advice} />}
                  </React.Fragment>
                ))}
                {sameModel.length > 1 && (
                  <SquishButton style={styles.trackBtn} onPress={() => router.push({ pathname: "/compare" as any, params: { product_name: shownSearch.current } })}>
                    <Ionicons name="bar-chart-outline" size={18} color={COLORS.textPrimary} />
                    <Text style={styles.trackText}>Compare {sameModel.length} prices</Text>
                  </SquishButton>
                )}
              </View>
            ) : null}

            {!loading && otherStores.length > 0 && (
              <View style={styles.otherStores}>
                <Text style={styles.sectionTitle}>
                  {results.length > 0 ? 'Also check these stores' : error ? 'Look in these stores' : 'Found at these stores'}
                </Text>
                <Text style={styles.otherStoresNote}>These stores do not share prices with us. Open them to see the price.</Text>
                {otherStores.map((store) => (
                  <TouchableOpacity key={store.platform} style={styles.otherStoreRow} onPress={() => openProductUrl(store.buy_url || store.url)} accessibilityRole="link">
                    <PlatformBadge platform={store.platform} />
                    <Text style={styles.otherStoreText} numberOfLines={2}>{store.platform}: {store.title}</Text>
                    <Ionicons name="open-outline" size={16} color={COLORS.info} />
                  </TouchableOpacity>
                ))}
              </View>
            )}
            {!loading && <AffiliateNote items={[...results, ...otherStores]} />}

            {/* Suggested searches, only before the first search: afterwards they would look like its results */}
            {showWelcome && suggestions?.length !== 0 && (
              <View style={styles.trendingSection}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Try These Searches</Text>
                </View>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.trendingScroll}>
                  {suggestions ? suggestions.map((item) => (
                    <TouchableOpacity key={item.name} onPress={() => handleSearch(item.name)} accessibilityRole="button">
                      <GlowCard intensity={0.1} style={styles.trendingCard} noPadding>
                        <LinearGradient colors={['rgba(255,255,255,0.05)', 'transparent']} style={StyleSheet.absoluteFillObject} />
                        {item.image_url ? (
                          <Image source={{ uri: smallPicture(item.image_url) }} style={styles.trendingImg} resizeMode="contain" />
                        ) : (
                          <View style={styles.trendingImagePlaceholder}>
                            <Ionicons name="search" size={32} color={COLORS.warning} />
                          </View>
                        )}
                        <View style={styles.trendingInfo}>
                          <Text style={styles.trendingName} numberOfLines={2}>{item.name}</Text>
                          <Text style={styles.trendingPrice}>From {parsePrice(item.price)}</Text>
                        </View>
                      </GlowCard>
                    </TouchableOpacity>
                  )) : [0, 1, 2, 3, 4].map((place) => <Skeleton key={place} width={140} height={178} borderRadius={RADIUS.lg} />)}
                </ScrollView>
              </View>
            )}

            {showWelcome && (
              <View style={styles.emptyState}>
                <Text style={styles.emptyTitle}>What are you looking for?</Text>
                <Text style={styles.emptySub}>Type a model name, or a kind of product with your budget, like “phone under 20000”.</Text>
                <TouchableOpacity style={styles.privacyLink} onPress={() => router.push('/privacy' as any)} accessibilityRole="link">
                  <Text style={styles.privacyText}>Privacy policy</Text>
                </TouchableOpacity>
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
  scrollContent: { ...PAGE_WIDTH, padding: SPACING.lg, paddingBottom: 120 },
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
  notice: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginTop: SPACING.md, padding: SPACING.md, borderRadius: RADIUS.md, backgroundColor: COLORS.bgCard, borderWidth: 1, borderColor: COLORS.warning },
  noticeBody: { flex: 1, gap: SPACING.sm },
  noticeText: { ...FONTS.bodySmall, color: COLORS.textPrimary },
  noticeLink: { ...FONTS.button, color: COLORS.info },
  
  trendingSection: { marginTop: SPACING.xl, marginBottom: SPACING.md },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.md },
  sectionTitle: { ...FONTS.h3, color: COLORS.textPrimary },
  viewAll: { ...FONTS.caption, color: COLORS.info },
  trendingScroll: { gap: SPACING.md },
  trendingCard: { width: 140, overflow: 'hidden' },
  trendingImg: { height: 100, backgroundColor: '#FFF' },
  trendingImagePlaceholder: { height: 100, backgroundColor: COLORS.bgElevated, alignItems: 'center', justifyContent: 'center' },
  trendingInfo: { height: 76, padding: SPACING.sm, justifyContent: 'space-between' },
  trendingName: { ...FONTS.bodySmall, color: COLORS.textPrimary, fontWeight: '600' },
  trendingPrice: { ...FONTS.caption, color: COLORS.info },

  filterRow: { flexDirection: 'row', gap: SPACING.sm, marginBottom: SPACING.lg },
  filterChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: RADIUS.pill, backgroundColor: COLORS.bgGlass, borderWidth: 1, borderColor: COLORS.glassBorder },
  filterChipActive: { backgroundColor: COLORS.info, borderColor: COLORS.info },
  filterText: { ...FONTS.caption, color: COLORS.textSecondary },
  filterTextActive: { color: '#FFF', fontWeight: 'bold' },

  emptyState: { alignItems: 'center', marginTop: 40 },
  emptyTitle: { ...FONTS.h3, color: COLORS.textPrimary, marginBottom: SPACING.sm },
  emptySub: { ...FONTS.bodySmall, color: COLORS.textSecondary, textAlign: 'center', maxWidth: 280, lineHeight: 22 },
  privacyLink: { marginTop: SPACING.lg },
  privacyText: { ...FONTS.bodySmall, color: COLORS.textSecondary, textDecorationLine: 'underline' },
  
  grid: { gap: SPACING.md },
  
  resultCard: { marginBottom: SPACING.sm, overflow: 'hidden' },
  cardTop: { flexDirection: 'row', gap: SPACING.md, marginBottom: SPACING.md },
  resImgPlaceholder: { width: 50, height: 50, borderRadius: 8, backgroundColor: COLORS.bgElevated, alignItems: 'center', justifyContent: 'center' },
  resImg: { width: 64, height: 64, borderRadius: 8, backgroundColor: '#FFF' },
  storeRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  storeText: { ...FONTS.caption, color: COLORS.textSecondary },
  bestBadge: { flexDirection: 'row', alignItems: 'center', gap: SPACING.xs, marginBottom: SPACING.sm },
  bestText: { ...FONTS.badge, color: COLORS.warning, textTransform: 'uppercase' },
  scoreText: { ...FONTS.badge, color: COLORS.info },
  dealRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: SPACING.md },
  dealText: { ...FONTS.caption, flex: 1, color: COLORS.textSecondary, fontSize: 12 },
  dropText: { color: COLORS.success, fontWeight: '600' },
  stockText: { ...FONTS.caption, color: COLORS.success, fontWeight: '600' },
  otherStores: { marginTop: SPACING.xl, gap: SPACING.sm },
  otherStoresNote: { ...FONTS.caption, color: COLORS.textSecondary },
  otherStoreRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, padding: SPACING.md, borderRadius: RADIUS.md, backgroundColor: COLORS.bgGlass, borderWidth: 1, borderColor: COLORS.glassBorder },
  otherStoreText: { ...FONTS.bodySmall, color: COLORS.textPrimary, flex: 1 },
  productName: { ...FONTS.body, fontFamily: 'SpaceGrotesk_600SemiBold', color: COLORS.textPrimary, marginBottom: 4 },
  platformRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ratingText: { ...FONTS.caption, color: COLORS.warning, fontWeight: 'bold' },
  
  priceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.lg },
  cyanPriceBadge: { backgroundColor: COLORS.info + '25', paddingHorizontal: 12, paddingVertical: 6, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.info },
  cyanPriceText: { ...FONTS.priceSm, color: COLORS.info },
  
  actionsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.md }, // "View on Marks & Spencer" needs a line of its own on a phone
  trackBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 12, paddingHorizontal: 16, borderRadius: RADIUS.md, backgroundColor: COLORS.bgGlass, borderWidth: 1, borderColor: COLORS.glassBorder },
  trackText: { ...FONTS.button, color: COLORS.textPrimary },
  buyBtn: { flex: 1, alignItems: 'center', justifyContent: 'center', borderRadius: RADIUS.md, overflow: 'hidden', paddingVertical: 12, paddingHorizontal: 16 },
  buyText: { ...FONTS.button, color: '#FFF' },
});
