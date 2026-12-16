/**
 * DealSignalBadge — Visual badge for GENUINE_BARGAIN / FAKE_DISCOUNT / HIGH_PRICE / NORMAL
 */
import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { COLORS, FONTS, RADIUS, SHADOWS } from '../../constants/design-system';

type DealLabel = 'GENUINE_BARGAIN' | 'FAKE_DISCOUNT' | 'HIGH_PRICE' | 'NORMAL' | 'INSUFFICIENT_DATA';

interface DealSignalBadgeProps {
  label: DealLabel;
  compact?: boolean;
}

const CONFIG: Record<DealLabel, { color: string; icon: string; text: string; bg: string }> = {
  GENUINE_BARGAIN: {
    color: COLORS.genuineBargain,
    icon: '✨',
    text: 'Real Deal',
    bg: 'rgba(16, 185, 129, 0.15)',
  },
  FAKE_DISCOUNT: {
    color: COLORS.fakeDiscount,
    icon: '⚠️',
    text: 'Fake Discount',
    bg: 'rgba(245, 158, 11, 0.15)',
  },
  HIGH_PRICE: {
    color: COLORS.warning,
    icon: '📈',
    text: 'Price Is High',
    bg: 'rgba(245, 158, 11, 0.15)',
  },
  NORMAL: {
    color: COLORS.normalPrice,
    icon: '💎',
    text: 'Fair Price',
    bg: 'rgba(99, 102, 241, 0.15)',
  },
  INSUFFICIENT_DATA: {
    color: COLORS.textMuted,
    icon: '📊',
    text: 'New',
    bg: 'rgba(71,85,105,0.15)',
  },
};

export const DealSignalBadge: React.FC<DealSignalBadgeProps> = ({ label, compact = false }) => {
  const pulseAnim = useRef(new Animated.Value(0.4)).current;
  const cfg = CONFIG[label] || CONFIG.NORMAL;

  useEffect(() => {
    if (label === 'GENUINE_BARGAIN') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1, duration: 1200, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 0.4, duration: 1200, useNativeDriver: true }),
        ])
      ).start();
    }
  }, [label]);

  if (compact) {
    return (
      <View style={[styles.compact, { backgroundColor: cfg.bg, borderColor: cfg.color + '40' }]}>
        <Text style={[styles.compactText, { color: cfg.color }]}>{cfg.icon} {cfg.text}</Text>
      </View>
    );
  }

  return (
    <Animated.View
      style={[
        styles.badge,
        { backgroundColor: cfg.bg, borderColor: cfg.color + '40' },
        label === 'GENUINE_BARGAIN' && { ...SHADOWS.glow(cfg.color, 0.3) },
      ]}
    >
      <Text style={styles.icon}>{cfg.icon}</Text>
      <Text style={[styles.label, { color: cfg.color }]}>{cfg.text}</Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    gap: 4,
  },
  icon: {
    fontSize: 14,
  },
  label: {
    ...FONTS.badge,
    textTransform: 'uppercase',
  },
  compact: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
    borderWidth: 1,
  },
  compactText: {
    ...FONTS.badge,
    fontSize: 10,
  },
});
