/**
 * AdviceCard — The buy or wait verdict, and the AI text that explains it a few seconds later
 */
import React from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, SPACING } from '../../constants/design-system';
import { Advice, Verdict } from '../../hooks/useAdvice';
import { GlowCard } from './GlowCard';
import { Skeleton } from './SkeletonLoader';

const MESSAGES = {
  loading: 'Comparing these prices for you...',
  failed: 'We could not load the advice this time. The prices are not affected.',
};

const LOOKS: Record<Verdict['action'], { icon: keyof typeof Ionicons.glyphMap; color: string }> = {
  buy: { icon: 'checkmark-circle', color: COLORS.success },
  fair: { icon: 'thumbs-up', color: COLORS.success },
  wait: { icon: 'hand-left', color: COLORS.warning },
  unknown: { icon: 'bulb', color: COLORS.textAccent },
};

/** `title` is used when there is no verdict, for example when the product is sold out. */
export const AdviceCard: React.FC<{ title: string; advice: Advice }> = ({ title, advice }) => {
  const { width } = useWindowDimensions();
  if (advice.status === 'none') return null;

  const { status, verdict } = advice;
  const look = verdict ? LOOKS[verdict.action] : { icon: 'bulb' as const, color: COLORS.warning };
  // About as tall as the finished text, so the products below hardly move when it arrives.
  const placeholderLines = status === 'loading' ? (width < 600 ? 5 : 1) : 0;
  return (
    <GlowCard glowColor={COLORS.gradientAccent[0]} intensity={0.25} style={styles.card}>
      <View style={styles.header}>
        <Ionicons name={look.icon} size={20} color={look.color} />
        <Text style={[styles.title, verdict && { color: look.color }]}>{verdict ? verdict.title : `🤖 ${title}`}</Text>
      </View>
      <Text style={styles.text} accessibilityLiveRegion="polite">
        {status === 'ready' ? advice.text : status === 'failed' && verdict ? verdict.reason : MESSAGES[status]}
      </Text>
      {Array.from({ length: placeholderLines }, (_, line) => (
        <Skeleton key={line} height={10} width={line === placeholderLines - 1 ? '60%' : '100%'} style={styles.placeholder} />
      ))}
      {verdict ? <Text style={styles.note}>🤖 Decided by fixed rules from real prices, explained by AI.</Text> : null}
    </GlowCard>
  );
};

const styles = StyleSheet.create({
  card: { marginBottom: SPACING.lg },
  header: { flexDirection: 'row', alignItems: 'center', gap: SPACING.sm, marginBottom: SPACING.sm },
  title: { ...FONTS.body, color: COLORS.textPrimary, fontWeight: '700' },
  text: { ...FONTS.bodySmall, color: COLORS.textSecondary, lineHeight: 22 },
  note: { ...FONTS.caption, color: COLORS.textSecondary, marginTop: SPACING.sm },
  placeholder: { marginVertical: 6 }, // With the bar's height this equals one line of text
});
