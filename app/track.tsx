import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Switch, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { PAGE_WIDTH, COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../constants/design-system';
import { LoginGate } from '../components/LoginGate';
import { MeshGradientBG } from '../components/ui/MeshGradientBG';
import { GlowCard } from '../components/ui/GlowCard';
import { PlatformBadge } from '../components/ui/PlatformBadge';
import { SquishButton } from '../components/ui/SquishButton';
import { apiRequest, wishlistAPI } from '../utils/api';
import { getUserId } from '../utils/auth';
import { notify } from '../utils/notify';

export default function TrackScreen() {
  return (
    <LoginGate icon="notifications" title="Get a price drop alert" reason="Log in to save this product. We check its price and email you when it drops.">
      <TrackForm />
    </LoginGate>
  );
}

function TrackForm() {
  const router = useRouter();
  const params = useLocalSearchParams();
  
  const productName = String(params.product_name || "Product");
  const platform = String(params.platform || "Unknown");
  const productUrl = String(params.product_url || '');
  const rawPriceDigits = String(params.price || '').replace(/[^0-9]/g, '');
  const parsedPrice = Number(rawPriceDigits);
  // null when the store price is unknown; never substitute a made-up price
  const currentPrice = parsedPrice > 0 ? parsedPrice : null;
  
  const [targetPrice, setTargetPrice] = useState(currentPrice ? Math.floor(currentPrice * 0.9).toString() : '');
  const [alertsEnabled, setAlertsEnabled] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    // Show the customer's saved choice. Without it the switch keeps its default.
    apiRequest('/api/dashboard')
      .then((data) => setAlertsEnabled(data?.stats?.notification_enabled !== false))
      .catch((error) => console.warn('Could not load the email setting:', error));
  }, []);

  const handleSetAlert = async () => {
    setSaving(true);
    try {
      if (!(await getUserId())) {
        notify('Not Logged In', 'Please log in to track products.', () => router.push('/login'));
        return;
      }

      const response = await wishlistAPI.addProduct({
        name: productName,
        url: productUrl,
        targetPrice: Number(targetPrice.replace(/[^0-9]/g, '')) || undefined,
        emailAlerts: alertsEnabled,
      });

      if (response.success) {
        notify(
          'Added to Wishlist',
          `We'll check the price on ${platform} and tell you when it drops${targetPrice ? ` below ₹${targetPrice}` : ''}.`,
          () => router.replace('/wishlist'),
        );
      } else {
        notify('Could not add product', response.message || 'Please try again.');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <MeshGradientBG />
      
      {/* Header */}
      <View style={styles.header}>
        <SquishButton onPress={() => router.back()} style={styles.backBtn} accessibilityLabel="Go back">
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
              <Text style={styles.currentPrice}>{currentPrice ? `₹${currentPrice.toLocaleString('en-IN')}` : 'Check site for price'}</Text>
              <PlatformBadge platform={platform} size="md" />
           </View>
        </View>

        {/* PRICE HISTORY */}
        <Text style={styles.sectionTitle}>Price History</Text>
        <GlowCard noPadding style={styles.graphCardOuter} intensity={0.2} glowColor={COLORS.gradientCool[0]}>
           <View style={styles.graphCardInner}>
              <Text style={styles.settingSub}>Price history starts when you add this product to your wishlist.</Text>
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
                    <Text style={styles.settingSub}>For all products you track</Text>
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
  
  scrollContent: { ...PAGE_WIDTH, padding: SPACING.lg, paddingBottom: 120 },
  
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
