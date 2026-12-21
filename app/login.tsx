import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, KeyboardAvoidingView, Platform, TouchableOpacity, ActivityIndicator } from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { PAGE_WIDTH, COLORS, FONTS, SPACING, RADIUS, SHADOWS } from '../constants/design-system';
import { MeshGradientBG } from '../components/ui/MeshGradientBG';
import { SquishButton } from '../components/ui/SquishButton';
import { API } from '../constants/api-config';

import { saveUser } from '../utils/auth';

export default function LoginScreen() {
  const router = useRouter();
  const { reason } = useLocalSearchParams<{ reason?: string }>();
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(
    reason === 'ended' ? 'Please log in to continue.'
      : reason === 'deleted' ? 'Your account and its data have been deleted.'
      : null,
  );
  const [loading, setLoading] = useState(false);

  const getNormalizedEmail = () => email.trim().toLowerCase();

  const handleRequestOtp = async () => {
    const normalizedEmail = getNormalizedEmail();
    if (!normalizedEmail) {
      setError('Please enter your email first.');
      return;
    }

    setLoading(true);
    setError(null);
    setInfo(null);

    try {
      console.log('🔐 Requesting OTP from:', API.requestOtp);
      console.log('📧 Email:', normalizedEmail);
      
      const res = await fetch(API.requestOtp, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: normalizedEmail }),
      });

      console.log('📡 Response status:', res.status);
      const data = await res.json().catch(() => ({}));
      console.log('📦 Response data:', data);
      
      if (!res.ok || !data?.success) {
        const message = data?.detail || data?.error || data?.message || 'Failed to send OTP.';
        throw new Error(message);
      }

      setOtpSent(true);
      setInfo('OTP sent. Check your email inbox.');
    } catch (e: any) {
      console.error('❌ OTP Request Error:', e);
      setError(e?.message || 'Could not send OTP.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    const normalizedEmail = getNormalizedEmail();
    const otpCode = otp.trim();

    if (!normalizedEmail) {
      setError('Please enter your email first.');
      return;
    }

    if (!otpCode) {
      setError('Please enter the OTP code.');
      return;
    }

    setLoading(true);
    setError(null);
    setInfo(null);

    try {
      const res = await fetch(API.verifyOtp, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: normalizedEmail, otp: otpCode }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.success) {
        const message = data?.detail || data?.error || data?.message || 'OTP verification failed.';
        throw new Error(message);
      }

      const userData = {
        id: String(data?.user_id || normalizedEmail),
        email: String(data?.email || normalizedEmail),
        accessToken: String(data?.access_token || ''),
        tokenExpiresAt: typeof data?.expires_at === 'string' ? data.expires_at : undefined,
        name: normalizedEmail.split('@')[0],
      };

      if (!userData.accessToken) {
        throw new Error('Login succeeded but no secure session was returned. Please try again.');
      }

      await saveUser(userData);
      // Return to the page that asked for the login. There is none when the login page was opened directly.
      if (router.canGoBack()) router.back();
      else router.replace('/');
    } catch (e: any) {
      setError(e?.message || 'Could not verify OTP.');
    } finally {
      setLoading(false);
    }
  };


  return (
    <SafeAreaView style={styles.container}>
      <MeshGradientBG />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.content}>
        <View style={styles.header}>
          <View style={styles.logoCircle}>
            <Ionicons name="cart" size={40} color={COLORS.info} />
          </View>
          <Text style={styles.title}>SmartShop AI</Text>
          <Text style={styles.subtitle}>
            {otpSent
              ? 'Enter the OTP sent to your email to continue'
              : 'Log in to save products and get an email when a price drops. We send you an OTP, so you need no password.'}
          </Text>

        </View>

        <View style={styles.form}>
          <View style={styles.inputWrapper}>
            <Text style={styles.floatingLabel}>Email Address</Text>
            <TextInput
              style={[styles.input, otpSent && styles.inputDisabled]}
              value={email}
              onChangeText={(value) => {
                setEmail(value);
                setError(null);
                setInfo(null);
              }}
              keyboardType="email-address"
              autoCapitalize="none"
              editable={!loading && !otpSent}
              accessibilityLabel="Email address"
            />

            {otpSent ? (
              <>
                <Text style={styles.floatingLabel}>OTP Code</Text>
                <TextInput
                  style={styles.input}
                  value={otp}
                  onChangeText={(value) => {
                    setOtp(value);
                    setError(null);
                    setInfo(null);
                  }}
                  keyboardType="number-pad"
                  maxLength={6}
                  placeholder="Enter 6-digit OTP"
                  placeholderTextColor={COLORS.textMuted}
                />
              </>
            ) : null}

            {/* Alerts, so screen readers read them out as soon as they appear */}
            {info ? <Text style={styles.infoText} accessibilityRole="alert">{info}</Text> : null}
            {error ? <Text style={styles.errorText} accessibilityRole="alert">{error}</Text> : null}

            <SquishButton
              style={styles.primaryBtn}
              onPress={otpSent ? handleVerifyOtp : handleRequestOtp}
              disabled={loading}
            >
              <LinearGradient colors={COLORS.gradientCool} style={StyleSheet.absoluteFillObject} start={{x:0, y:0}} end={{x:1, y:1}} />
              {loading ? <ActivityIndicator color="#FFF" /> : (
                <>
                  <Text style={styles.btnText}>{otpSent ? 'Verify OTP' : 'Send OTP'}</Text>
                  <Ionicons name="arrow-forward" size={18} color="#FFF" />
                </>
              )}
            </SquishButton>

            {otpSent ? (
              <View style={styles.secondaryActions}>
                <TouchableOpacity
                  style={styles.resendBtn}
                  accessibilityRole="button"
                  onPress={() => {
                    setOtp('');
                    setOtpSent(false);
                    setError(null);
                    setInfo(null);
                  }}
                  disabled={loading}
                >
                  <Text style={styles.resendText}>Use different email</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.resendBtn} onPress={handleRequestOtp} disabled={loading} accessibilityRole="button">
                  <Text style={styles.resendText}>Resend OTP</Text>
                </TouchableOpacity>
              </View>
            ) : null}

            <TouchableOpacity style={styles.resendBtn} onPress={() => router.dismissTo('/')} accessibilityRole="link">
              <Text style={styles.privacyText}>Continue without logging in</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.resendBtn} onPress={() => router.push('/privacy' as any)} accessibilityRole="link">
              <Text style={styles.privacyText}>How we use your data: Privacy policy</Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { ...PAGE_WIDTH, maxWidth: 480, flex: 1, padding: SPACING.xl, justifyContent: 'center' },
  header: { alignItems: 'center', marginBottom: 60 },
  logoCircle: { width: 80, height: 80, borderRadius: 40, backgroundColor: COLORS.bgCard, alignItems: 'center', justifyContent: 'center', marginBottom: SPACING.lg, borderWidth: 1, borderColor: COLORS.glassBorder, ...SHADOWS.glow(COLORS.info, 0.3) },
  title: { ...FONTS.h1, color: COLORS.textPrimary, marginBottom: SPACING.sm },
  subtitle: { ...FONTS.body, color: COLORS.textSecondary, textAlign: 'center', maxWidth: '80%' },
  
  form: { gap: SPACING.xl },
  inputWrapper: { gap: SPACING.lg },
  floatingLabel: { position: 'relative', left: 0, zIndex: 1, ...FONTS.bodySmall, color: COLORS.textMuted },
  input: { height: 56, backgroundColor: COLORS.bgCard, borderRadius: RADIUS.md, paddingHorizontal: SPACING.md, paddingTop: 12, ...FONTS.body, color: COLORS.textPrimary, borderWidth: 1, borderColor: COLORS.glassBorder },
  inputDisabled: { opacity: 0.65 },

  infoText: { ...FONTS.bodySmall, color: COLORS.success },
  errorText: { ...FONTS.bodySmall, color: COLORS.error },

  primaryBtn: { height: 56, borderRadius: RADIUS.md, overflow: 'hidden', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
  btnText: { ...FONTS.button, color: '#FFF' },

  secondaryActions: { gap: SPACING.sm },
  resendBtn: { alignItems: 'center' },
  privacyText: { ...FONTS.bodySmall, color: COLORS.textSecondary, textDecorationLine: 'underline' },
  resendText: { ...FONTS.bodySmall, color: COLORS.textMuted },
});
