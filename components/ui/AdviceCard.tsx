/**
 * AdviceCard — AI buy or wait advice, which arrives a few seconds after the products
 */
import React from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING } from '../../constants/design-system';
import { Advice } from '../../hooks/useAdvice';
import { GlowCard } from './GlowCard';
import { Skeleton } from './SkeletonLoader';

const MESSAGES = {
  loading: 'Comparing these prices for you...',
  failed: 'We could not load the advice this time. The prices below are not affected.',
};

export const AdviceCard: React.FC<{ title: string; advice: Advice }> = ({ title, advice }) => {
  const { width } = useWindowDimensions();
  if (advice.status === 'none') return null;

  // About as tall as the finished text, so the products below hardly move when it arrives.
  const placeholderLines = advice.status === 'loading' ? (width < 600 ? 6 : 2) : 0;
  return (
    <GlowCard glowColor={COLORS.gradientAccent[0]} intensity={0.25} style={styles.card}>
      <View style={styles.header}>
        <Ionicons name="bulb" size={20} color={COLORS.warning} />
        <Text style={styles.title}>🤖 {title}</Text>
      </View>
      <Text style={styles.text} accessibilityLiveRegion="polite">
        {advice.status === 'ready' ? advice.text : MESSAGES[advice.status]}
      </Text>
      {Array.from({ length: placeholderLines }, (_, line) => (
        <Skeleton key={line} height={10} width={line === placeholderLines - 1 ? '60%' : '100%'} style={styles.placeholder} />
      ))}
    </GlowCard>
  );
};

const styles = StyleSheet.create({
  card: { marginBottom: SPACING.lg },
  header: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: SPACING.sm },
  title: { ...FONTS.body, color: COLORS.textPrimary, fontWeight: '700' },
  text: { ...FONTS.bodySmall, color: COLORS.textSecondary, lineHeight: 22 },
  placeholder: { marginVertical: 6 }, // With the bar's height this equals one line of text
});
