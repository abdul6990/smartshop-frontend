/**
 * LoginGate — Shows a screen to logged-in customers. Others first read what a login is for.
 */
import React, { useCallback, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, PAGE_WIDTH, RADIUS, SPACING } from '../constants/design-system';
import { getUserId } from '../utils/auth';
import { MeshGradientBG } from './ui/MeshGradientBG';
import { SquishButton } from './ui/SquishButton';

interface LoginGateProps {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  reason: string;
  children: React.ReactNode;
}

export const LoginGate: React.FC<LoginGateProps> = ({ icon, title, reason, children }) => {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(); // undefined until the saved login is read

  // Checked each time the screen opens, so the customer sees it as soon as they come back from the login page.
  useFocusEffect(useCallback(() => {
    let current = true;
    getUserId().then((id) => { if (current) setUserId(id); });
    return () => { current = false; };
  }, []));

  // The key starts the screen afresh for each customer, so nobody sees the data of the last one.
  if (userId) return <React.Fragment key={userId}>{children}</React.Fragment>;

  return (
    <SafeAreaView style={styles.container}>
      <MeshGradientBG />
      {userId === null && (
        <View style={styles.content}>
          <Ionicons name={icon} size={48} color={COLORS.info} />
          <Text style={styles.title} accessibilityRole="header">{title}</Text>
          <Text style={styles.reason}>{reason}</Text>
          <SquishButton style={styles.button} onPress={() => router.push('/login')}>
            <LinearGradient colors={COLORS.gradientCool} style={StyleSheet.absoluteFillObject} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} />
            <Text style={styles.buttonText}>Log in with your email</Text>
          </SquishButton>
          <TouchableOpacity onPress={() => router.dismissTo('/')} accessibilityRole="link">
            <Text style={styles.link}>Back to search</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { ...PAGE_WIDTH, maxWidth: 480, flex: 1, alignItems: 'center', justifyContent: 'center', gap: SPACING.md, padding: SPACING.xl },
  title: { ...FONTS.h2, color: COLORS.textPrimary, textAlign: 'center' },
  reason: { ...FONTS.body, color: COLORS.textSecondary, textAlign: 'center' },
  button: { height: 48, paddingHorizontal: SPACING.xl, marginVertical: SPACING.sm, borderRadius: RADIUS.pill, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  buttonText: { ...FONTS.button, color: '#FFF' },
  link: { ...FONTS.bodySmall, color: COLORS.textSecondary, textDecorationLine: 'underline' },
});
