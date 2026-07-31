import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, Switch, TextInput, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../constants/design-system';
import { MeshGradientBG } from '../components/ui/MeshGradientBG';
import { GlowCard } from '../components/ui/GlowCard';
import { PlatformBadge } from '../components/ui/PlatformBadge';
import { SquishButton } from '../components/ui/SquishButton';
import { AnimatedPriceChart } from '../components/ui/AnimatedPriceChart';
import { wishlistAPI, productsAPI } from '../utils/api';
import { getUserId } from '../utils/auth';

// Generate fallback price history for the graph when real data is unavailable
const generateFallbackGraphData = (basePrice: number) => {
  const data = [];
  let currentPrice = basePrice * 1.2; // Start higher
  
  for (let i = 0; i <= 30; i++) {
    const change = (Math.random() - 0.4) * 0.05 * currentPrice; 
    currentPrice = currentPrice + change;
    if (i === 30) currentPrice = basePrice;
    
    data.push({
      date: `Day ${i}`,
      price: currentPrice
    });
  }
  return data;
};

export default function TrackScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  
  const productName = String(params.product_name || "Product");
  const platform = String(params.platform || "Amazon");
  const rawPriceDigits = String(params.price || '').replace(/[^0-9]/g, '');
  const parsedPrice = Number(rawPriceDigits);
  const currentPrice = (!isNaN(parsedPrice) && parsedPrice > 0) ? parsedPrice : 899;
  
  const [targetPrice, setTargetPrice] = useState(Math.floor(currentPrice * 0.9).toString());
  const [alertsEnabled, setAlertsEnabled] = useState(true);
  const [saving, setSaving] = useState(false);
  const [graphData, setGraphData] = useState(generateFallbackGraphData(currentPrice));
  
  // Fetch price history from API
  useEffect(() => {
    const fetchPriceHistory = async () => {
      try {
        const productId = String(params.product_id || `product-${productName}`);
        console.log(`📊 Fetching price history for product ${productId}`);
        
        // Note: In a real implementation, you would call the API
        // const response = await productsAPI.getPriceHistory(productId);
        // setGraphData(response.history || generateFallbackGraphData(currentPrice));
        
        // For now, use fallback data
        setGraphData(generateFallbackGraphData(currentPrice));
      } catch (error) {
        console.warn('⚠️ Could not fetch price history, using fallback:', error);
        setGraphData(generateFallbackGraphData(currentPrice));
      }
    };
    
    fetchPriceHistory();
  }, [productName, currentPrice]);

  const handleSetAlert = async () => {
    console.log('🔔 Set Price Alert button pressed');
    setSaving(true);
    try {
      const userId = await getUserId();
      console.log('👤 User ID:', userId);
      
      if (!userId) {
        Alert.alert('Not Logged In', 'Please log in to track products first.');
        setSaving(false);
        return;
      }

      const productId = params.product_id || `product-${productName}`;
      console.log('📦 Adding to wishlist:', { productId, targetPrice, productName, platform });
      
      // Add product to wishlist with target price, product details and initial current price
      const response = await wishlistAPI.addProduct(
        String(productId),
        targetPrice ? Number(targetPrice) : undefined,
        productName,
        platform,
        currentPrice
      );

      console.log('📊 API Response:', response);

      if (response.success) {
        Alert.alert(
          '✅ Added to Wishlist!', 
          `We'll monitor "${productName}" and notify you when the price drops${targetPrice ? ` below ₹${targetPrice}` : ''}.`,
          [{ text: 'Great!', onPress: () => router.back() }]
        );
      } else {
        Alert.alert('Error', response.message || 'Failed to add to wishlist. Please try again.');
      }
    } catch (e: any) {
      console.error('❌ Error setting alert:', e);
      Alert.alert('Error', e?.message || 'Could not connect to server. Is the backend running?');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <MeshGradientBG />
      
      {/* Header */}
      <View style={styles.header}>
        <SquishButton onPress={() => router.back()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={COLORS.textPrimary} />
        </SquishButton>
        <Text style={styles.headerTitle} numberOfLines={1}>Product Tracking</Text>
        <View style={{width: 40}} /> 
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {/* HERO SECTION */}
        <View style={styles.heroSection}>
           <Text style={styles.productTitle}>{productName}</Text>
           <View style={styles.priceRow}>
              <Text style={styles.currentPrice}>₹{currentPrice.toLocaleString('en-IN')}</Text>
              <PlatformBadge platform={platform} size="md" />
           </View>
        </View>

        {/* PRICE HISTORY GRAPH */}
        <Text style={styles.sectionTitle}>Price Trend (Last 30 Days)</Text>
        <GlowCard noPadding style={styles.graphCardOuter} intensity={0.2} glowColor={COLORS.gradientCool[0]}>
           <View style={styles.graphCardInner}>
              <AnimatedPriceChart 
                 data={graphData} 
                 width={300} 
                 height={180} 
                 color={COLORS.gradientCool[0]}
              />
              <View style={styles.graphOverlay}>
                 <View style={styles.graphLabelBadge}>
                   <Text style={styles.graphLabelText}>30-Day Low</Text>
                 </View>
              </View>
           </View>
        </GlowCard>

        {/* ALERT CONFIGURATION */}
        <Text style={[styles.sectionTitle, { marginTop: SPACING.xl }]}>Alert Settings</Text>
        
        <GlowCard noPadding intensity={0.1}>
           <View style={styles.alertSettingsContainer}>
              
              {/* Target Price Input */}
              <View style={styles.settingRow}>
                 <View style={styles.settingTextContent}>
                    <Text style={styles.settingLabel}>Target Price</Text>
                    <Text style={styles.settingSub}>Notify me when it drops below</Text>
                 </View>
                 <View style={styles.inputWrapper}>
                    <Text style={styles.currencySymbol}>₹</Text>
                    <TextInput 
                       style={styles.priceInput}
                       value={targetPrice}
                       onChangeText={setTargetPrice}
                       keyboardType="numeric"
                       placeholderTextColor={COLORS.textMuted}
                    />
                 </View>
              </View>

              <View style={styles.divider} />

              {/* Toggle Switch */}
              <View style={styles.settingRow}>
                 <View style={styles.settingTextContent}>
                    <Text style={styles.settingLabel}>Email Notifications</Text>
                    <Text style={styles.settingSub}>Get alerts via email on price drop</Text>
                 </View>
                 
                 <View style={[styles.switchGlowWrapper, alertsEnabled && styles.switchGlowActive]}>
                   <Switch
                     trackColor={{ false: COLORS.bgElevated, true: COLORS.gradientPrimary[0] }}
                     thumbColor={"#FFF"}
                     ios_backgroundColor={COLORS.bgElevated}
                     onValueChange={setAlertsEnabled}
                     value={alertsEnabled}
                   />
                 </View>
              </View>

           </View>
        </GlowCard>

      </ScrollView>

      {/* BOTTOM "SET ALERT" BUTTON */}
      <View style={styles.bottomBar}>
        <SquishButton style={styles.setAlertBtn} onPress={handleSetAlert} disabled={saving}>
          <LinearGradient
            colors={COLORS.gradientPrimary}
            start={{x: 0, y: 0}} end={{x: 1, y: 1}}
            style={StyleSheet.absoluteFillObject}
          />
          <Ionicons name="notifications" size={20} color="#FFF" />
          <Text style={styles.setAlertText}>{saving ? 'Saving...' : 'Set Price Alert'}</Text>
        </SquishButton>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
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
  
  scrollContent: { padding: SPACING.lg, paddingBottom: 120 },
  
  heroSection: { marginBottom: SPACING.xl },
  productTitle: { ...FONTS.h2, color: COLORS.textPrimary, marginBottom: SPACING.xs },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: SPACING.md },
  currentPrice: { ...FONTS.h1, color: COLORS.textPrimary },
  
  sectionTitle: { ...FONTS.h3, color: COLORS.textPrimary, marginBottom: SPACING.md },
  
  graphCardOuter: {
    overflow: 'hidden',
  },
  graphCardInner: {
    padding: SPACING.lg,
    alignItems: 'center',
    backgroundColor: COLORS.bgElevated,
  },
  graphOverlay: {
    position: 'absolute',
    top: SPACING.md,
    right: SPACING.md,
  },
  graphLabelBadge: {
    backgroundColor: COLORS.gradientCool[0] + '30',
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: RADIUS.sm,
    borderWidth: 1,
    borderColor: COLORS.gradientCool[0] + '50',
  },
  graphLabelText: { ...FONTS.caption, color: COLORS.gradientCool[0] },
  
  alertSettingsContainer: {
    backgroundColor: COLORS.bgElevated,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.lg,
  },
  settingTextContent: { flex: 1, paddingRight: SPACING.md },
  settingLabel: { ...FONTS.body, color: COLORS.textPrimary, marginBottom: 4 },
  settingSub: { ...FONTS.caption, color: COLORS.textSecondary },
  
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.bg,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    width: 120,
  },
  currencySymbol: { ...FONTS.body, color: COLORS.textSecondary, marginRight: 4 },
  priceInput: { ...FONTS.body, color: COLORS.textPrimary, flex: 1 },
  
  divider: { height: 1, backgroundColor: COLORS.glassBorder, marginHorizontal: SPACING.lg },
  
  switchGlowWrapper: {
    borderRadius: 20,
    backgroundColor: 'transparent',
    padding: 2,
  },
  switchGlowActive: {
    ...SHADOWS.neon(COLORS.gradientPrimary[0]),
  },
  
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: SPACING.xl,
    paddingBottom: SPACING.xxl,
    backgroundColor: COLORS.bg,
    borderTopWidth: 1,
    borderColor: COLORS.glassBorder,
  },
  setAlertBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    borderRadius: RADIUS.full,
    gap: SPACING.sm,
    overflow: 'hidden',
  },
  setAlertText: { ...FONTS.button, color: '#FFF' },
});
