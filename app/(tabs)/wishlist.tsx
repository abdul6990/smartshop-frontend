import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, Image, Alert, Pressable, Platform, Modal, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { PAGE_WIDTH, COLORS, FONTS, SPACING, RADIUS } from '../../constants/design-system';
import { LoginGate } from '../../components/LoginGate';
import { AffiliateNote } from '../../components/ui/AffiliateNote';
import { MeshGradientBG } from '../../components/ui/MeshGradientBG';
import { GlowCard } from '../../components/ui/GlowCard';
import { AnimatedPriceChart } from '../../components/ui/AnimatedPriceChart';
import { SkeletonCard } from '../../components/ui/SkeletonLoader';
import { PlatformBadge } from '../../components/ui/PlatformBadge';
import { SquishButton } from '../../components/ui/SquishButton';
import { productsAPI, wishlistAPI } from '../../utils/api';
import { notify } from '../../utils/notify';

export default function Wishlist() {
  return (
    <LoginGate icon="heart" title="Your wishlist" reason="Log in to save products and see how their prices change.">
      <WishlistItems />
    </LoginGate>
  );
}

function WishlistItems() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [history, setHistory] = useState<{ date: string; price: number }[]>([]);

  const selectedProductId = selectedProduct?.product_id;
  useEffect(() => {
    setHistory([]);
    if (!selectedProductId) return;
    let current = true;
    productsAPI.getPriceHistory(selectedProductId)
      .then((data) => { if (current) setHistory(data?.data_points || []); })
      .catch((error) => console.warn('Could not load price history:', error));
    return () => { current = false; };
  }, [selectedProductId]);

  const fetchWishlist = async () => {
    try {
      console.log("📋 Fetching wishlist...");
      const response = await wishlistAPI.getWishlist();
      setLoadError(response.success ? null : response.message || 'Could not load your wishlist.');
      
      if (response.items && Array.isArray(response.items)) {
        console.log(`✅ Found ${response.items.length} wishlist items`);
        
        // Transform API response to expected format
        const formattedItems = response.items.map((item: any) => ({
          id: item.id,
          name: item.product_name || 'Product',
          price: item.price || 0,  // Current best price
          price_when_added: item.price_when_added || 0,
          platform: item.platform || 'Unknown',
          url: item.url || '',
          buy_url: item.buy_url || item.url || '',
          target_price: item.target_price,
          added_at: item.added_at,
          product_id: item.product_id,
          image_url: item.image_url || item.product_image,
          brand: item.product_brand,
          trackable: item.trackable !== false,
        }));
        
        console.log('Formatted wishlist items:', formattedItems);
        setItems(formattedItems);
      } else {
        console.log("⚠️ No items in wishlist");
        setItems([]);
      }
    } catch (error: any) {
      console.error("❌ Failed to fetch wishlist:", error?.message || error);
      setItems([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleRemoveItem = (itemId: string, itemName: string) => {
    const confirmed = Platform.OS === 'web' 
      ? window.confirm(`Are you sure you want to remove "${itemName}" from your wishlist?`)
      : null;

    if (Platform.OS === 'web') {
      if (confirmed) {
        removeItem(itemId);
      }
    } else {
      Alert.alert(
        '❌ Remove from Wishlist?',
        `Are you sure you want to remove "${itemName}" from your wishlist?`,
        [
          { text: 'Cancel', onPress: () => {}, style: 'cancel' },
          {
            text: 'Remove',
            onPress: () => removeItem(itemId),
            style: 'destructive',
          },
        ]
      );
    }
  };

  const removeItem = async (itemId: string) => {
    try {
      setDeleting(itemId);
      console.log('🗑️ Removing item:', itemId);
      
      // Use the wishlistAPI wrapper which handles auth and logging
      const response = await wishlistAPI.removeItem(itemId);
      
      if (response.success) {
        console.log('✅ Item removed successfully from backend');
        // Remove from local state using functional update to avoid stale state
        setItems(prevItems => prevItems.filter(item => item.id !== itemId));
        console.log('✅ Item removed from UI');
        
        notify('Removed', 'Item removed from wishlist');
      } else {
        console.error('❌ Backend error:', response);
        notify('Error', response.message || 'Failed to remove item');
      }
    } catch (error: any) {
      console.error('❌ Error removing item:', error);
      notify('Error', error?.message || 'Failed to remove item from wishlist');
    } finally {
      setDeleting(null);
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, []);

  // Refetch wishlist when tab is focused (after returning from Track screen)
  useFocusEffect(
    React.useCallback(() => {
      fetchWishlist();
    }, [])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchWishlist();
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

    if (loadError) {
      return (
        <View style={styles.emptyState}>
          <Ionicons name="alert-circle-outline" size={64} color={COLORS.textMuted} />
          <Text style={styles.emptySubtext}>{loadError}</Text>
        </View>
      );
    }

    if (items.length === 0) {
      return (
        <View style={styles.emptyState}>
          <Ionicons name="heart-outline" size={64} color={COLORS.textMuted} />
          <Text style={styles.emptyText}>Your wishlist is empty</Text>
          <Text style={styles.emptySubtext}>Search for products and add them to track prices.</Text>
        </View>
      );
    }

    return (
      <View style={styles.grid}>
        {items.map((item, i) => (
          <Pressable
            key={item.id || i}
            onPress={() => {
              console.log('👉 Opening product details for:', item.name);
              setSelectedProduct(item);
            }}
            disabled={deleting === item.id}
            // The card holds other buttons, so it is only for pointer taps.
            // Keyboards and screen readers open the details with the product name below.
            accessible={false}
            tabIndex={-1}
            {...(Platform.OS === 'web' && {
              onClick: (e: any) => {
                e.preventDefault();
                console.log('👉 Opening product details for:', item.name);
                setSelectedProduct(item);
              }
            } as any)}
          >
            <GlowCard intensity={0.1} style={{ marginBottom: SPACING.lg, opacity: deleting === item.id ? 0.5 : 1 }}>
              <View style={styles.cardHeader}>
                {item.image_url ? (
                  <Image source={{ uri: item.image_url }} style={styles.productImg} resizeMode="contain" />
                ) : (
                  <View style={styles.placeholderImg}>
                    <Ionicons name="image-outline" size={24} color={COLORS.textMuted} />
                  </View>
                )}
                <View style={styles.headerInfo}>
                  <Pressable
                    onPress={() => setSelectedProduct(item)}
                    accessibilityRole="button"
                    accessibilityLabel={`Show details for ${item.name}`}
                  >
                    <Text style={styles.productName} numberOfLines={2}>{item.name}</Text>
                  </Pressable>
                  <View style={styles.row}>
                    <PlatformBadge platform={item.platform} />
                    <Text style={styles.brandText}>{item.brand}</Text>
                  </View>
                </View>
                <Pressable 
                  onPress={() => {
                    console.log('🗑️ Delete button onPress fired for item:', item.id);
                    handleRemoveItem(item.id, item.name);
                  }}
                  disabled={deleting === item.id}
                  accessibilityRole="button"
                  accessibilityLabel={`Remove ${item.name} from wishlist`}
                  style={({pressed}) => [
                    styles.deleteBtn,
                    {opacity: pressed ? 0.6 : 1}
                  ]}
                  testID={`delete-btn-${item.id}`}
                  // For web: add onClick handler
                  {...(Platform.OS === 'web' && {
                    onClick: (e: any) => {
                      console.log('🗑️ Delete button onClick fired for item:', item.id);
                      e.preventDefault();
                      handleRemoveItem(item.id, item.name);
                    }
                  } as any)}
                >
                  {({pressed}) => (
                    <Ionicons 
                      name="trash-outline" 
                      size={24} 
                      color={deleting === item.id ? COLORS.textMuted : COLORS.error} 
                    />
                  )}
                </Pressable>
              </View>

              {!item.trackable ? (
                <View style={styles.untrackedBox}>
                  <Text style={styles.untrackedText}>
                    We can’t check this price. Remove it and add it again from a search.
                  </Text>
                  <Pressable
                    onPress={() => handleRemoveItem(item.id, item.name)}
                    disabled={deleting === item.id}
                    accessibilityRole="button"
                    accessibilityLabel={`Remove ${item.name} from wishlist`}
                    style={({ pressed }) => [styles.removeBtn, { opacity: pressed ? 0.6 : 1 }]}
                    {...(Platform.OS === 'web' && {
                      onClick: (e: any) => {
                        e.preventDefault();
                        e.stopPropagation();  // Do not open the details as well
                        handleRemoveItem(item.id, item.name);
                      }
                    } as any)}
                  >
                    <Text style={styles.removeText}>Remove</Text>
                  </Pressable>
                </View>
              ) : (
              <View style={styles.priceRow}>
                <View>
                  <Text style={styles.currentPrice}>{item.price > 0 ? `₹${item.price.toLocaleString('en-IN')}` : 'No price yet'}</Text>
                  {item.price > 0 && item.price_when_added > 0 && item.price < item.price_when_added && (
                    <Text style={styles.savingsText}>₹{(item.price_when_added - item.price).toLocaleString('en-IN')} cheaper than when added</Text>
                  )}
                </View>
                
                <View style={styles.chartContainer}>
                  {item.price > 0 && item.price_when_added > 0 ? (
                    <AnimatedPriceChart 
                      data={[
                        {date: '1', price: item.price_when_added},
                        {date: '2', price: item.price}
                      ]} 
                      width={80} 
                      height={40} 
                      color={item.price < item.price_when_added ? COLORS.success : COLORS.gradientPrimary[0]}
                    />
                  ) : (
                    <View style={{width: 80, height: 40, backgroundColor: COLORS.bgElevated, borderRadius: RADIUS.sm, justifyContent: 'center', alignItems: 'center'}}>
                      <Text style={{...FONTS.caption, color: COLORS.textMuted}}>N/A</Text>
                    </View>
                  )}
                </View>
              </View>
              )}
            </GlowCard>
          </Pressable>
        ))}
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
          <Text style={styles.title}>My Wishlist</Text>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{items.length}</Text>
          </View>
        </View>

        {renderContent()}
      </ScrollView>

      {/* Product Details Modal */}
      <Modal
        visible={!!selectedProduct}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedProduct(null)}
      >
        <Pressable 
          style={styles.modalOverlay} 
          onPress={() => setSelectedProduct(null)}
          // Only for pointer taps; keyboards use the Close button or the Escape key
          accessible={false}
          tabIndex={-1}
          {...(Platform.OS === 'web' && {
            onClick: () => setSelectedProduct(null)
          } as any)}
        >
          <Pressable 
            style={styles.modalContent}
            onPress={(e) => e.stopPropagation()}
            accessible={false}
            tabIndex={-1}
            {...(Platform.OS === 'web' && {
              onClick: (e: any) => e.stopPropagation()
            } as any)}
          >
            <ScrollView style={{flex: 1, padding: SPACING.lg}}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>{selectedProduct?.name}</Text>
                <Pressable 
                  onPress={() => setSelectedProduct(null)}
                  accessibilityRole="button"
                  accessibilityLabel="Close"
                  {...(Platform.OS === 'web' && {
                    onClick: () => setSelectedProduct(null)
                  } as any)}
                >
                  <Ionicons name="close" size={28} color={COLORS.textPrimary} />
                </Pressable>
              </View>

              {selectedProduct?.image_url && (
                <Image 
                  source={{ uri: selectedProduct.image_url }} 
                  style={styles.modalImage}
                  resizeMode="contain"
                />
              )}

              <View style={styles.detailSection}>
                <Text style={styles.detailLabel}>Platform</Text>
                <PlatformBadge platform={selectedProduct?.platform} />
              </View>

              <View style={styles.detailSection}>
                <Text style={styles.detailLabel}>Current Price</Text>
                <Text style={styles.detailValue}>
                  {selectedProduct?.price > 0 ? `₹${selectedProduct.price.toLocaleString('en-IN')}` : 'Not available'}
                </Text>
              </View>

              <View style={styles.detailSection}>
                <Text style={styles.detailLabel}>Price When Added</Text>
                <Text style={styles.detailValue}>
                  {selectedProduct?.price_when_added > 0 ? `₹${selectedProduct.price_when_added.toLocaleString('en-IN')}` : 'Not tracked'}
                </Text>
              </View>

              {selectedProduct?.price > 0 && selectedProduct?.price_when_added > 0 && selectedProduct.price !== selectedProduct.price_when_added && (
                <View style={styles.detailSection}>
                  <Text style={styles.detailLabel}>Price Change</Text>
                  <Text style={[
                    styles.detailValue,
                    { color: selectedProduct.price < selectedProduct.price_when_added ? COLORS.success : COLORS.error }
                  ]}>
                    {selectedProduct.price < selectedProduct.price_when_added ? '📉 Down' : '📈 Up'} by ₹{Math.abs(selectedProduct.price_when_added - selectedProduct.price).toLocaleString('en-IN')}
                  </Text>
                </View>
              )}

              <View style={styles.detailSection}>
                <Text style={styles.detailLabel}>Price History</Text>
                {history.length > 1 ? (
                  <AnimatedPriceChart data={history} width={240} height={80} />
                ) : (
                  <Text style={styles.detailValue}>Not enough price checks yet</Text>
                )}
              </View>

              <View style={styles.detailSection}>
                <Text style={styles.detailLabel}>Added to Wishlist</Text>
                <Text style={styles.detailValue}>
                  {new Date(selectedProduct?.added_at).toLocaleDateString('en-IN')}
                </Text>
              </View>

              <View style={styles.detailSection}>
                <Text style={styles.detailLabel}>Target Price</Text>
                <Text style={styles.detailValue}>
                  {selectedProduct?.target_price ? `₹${selectedProduct.target_price.toLocaleString('en-IN')}` : 'Not set'}
                </Text>
              </View>

              {selectedProduct?.url ? (
                <SquishButton onPress={() => Linking.openURL(selectedProduct.buy_url)} style={{ marginTop: SPACING.lg }} accessibilityRole="link">
                  <Text style={{ color: COLORS.textPrimary, fontWeight: '600' }}>View on {selectedProduct.platform}</Text>
                </SquishButton>
              ) : null}
              {selectedProduct ? <AffiliateNote items={[selectedProduct]} /> : null}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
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
    paddingBottom: 100,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xl,
    gap: SPACING.sm,
  },
  title: {
    ...FONTS.h1,
    color: COLORS.textPrimary,
  },
  badge: {
    backgroundColor: COLORS.bgCard,
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
  },
  badgeText: {
    ...FONTS.h3,
    color: COLORS.textAccent,
  },
  grid: {
    gap: SPACING.md,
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
  emptySubtext: {
    ...FONTS.body,
    color: COLORS.textSecondary,
    marginTop: SPACING.sm,
    textAlign: 'center',
  },
  cardHeader: {
    flexDirection: 'row',
    gap: SPACING.md,
    marginBottom: SPACING.md,
    alignItems: 'flex-start',
  },
  productImg: {
    width: 60,
    height: 60,
    borderRadius: RADIUS.md,
  },
  placeholderImg: {
    width: 60,
    height: 60,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.bgElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerInfo: {
    flex: 1,
    justifyContent: 'space-between',
  },
  deleteBtn: {
    padding: SPACING.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  productName: {
    ...FONTS.h3,
    color: COLORS.textPrimary,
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
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.sm,
    marginBottom: SPACING.lg,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderColor: COLORS.glassBorder,
  },
  untrackedBox: {
    gap: SPACING.md,
    marginTop: SPACING.sm,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
    borderColor: COLORS.glassBorder,
  },
  untrackedText: {
    ...FONTS.bodySmall,
    color: COLORS.textSecondary,
  },
  removeBtn: {
    alignSelf: 'flex-start',
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: SPACING.lg,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.error,
  },
  removeText: {
    ...FONTS.button,
    color: COLORS.error,
  },
  currentPrice: {
    ...FONTS.price,
    color: COLORS.textPrimary,
  },
  savingsText: {
    ...FONTS.caption,
    color: COLORS.success,
    marginTop: 4,
  },
  chartContainer: {
    width: 80,
    height: 40,
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.lg,
  },
  modalContent: {
    width: '100%',
    maxWidth: 500,
    maxHeight: '90%',
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  modalTitle: {
    ...FONTS.h2,
    color: COLORS.textPrimary,
    flex: 1,
  },
  modalImage: {
    width: '100%',
    height: 200,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.lg,
    backgroundColor: COLORS.bgElevated,
  },
  detailSection: {
    marginBottom: SPACING.lg,
    paddingBottom: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.glassBorder,
  },
  detailLabel: {
    ...FONTS.caption,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
  },
  detailValue: {
    ...FONTS.h3,
    color: COLORS.textPrimary,
  },
});
