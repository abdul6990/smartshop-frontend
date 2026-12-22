/**
 * PlatformBadge — Shows platform logo/icon
 */
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, FONTS, RADIUS } from '../../constants/design-system';

interface PlatformBadgeProps {
  platform?: string;
  size?: 'sm' | 'md';
}

const PLATFORM_COLORS: Record<string, string> = {
  'amazon': '#FF9900',
  'amazon india': '#FF9900',
  'flipkart': '#2874F0',
  'croma': '#0DB14B',
  'meesho': '#E74E8A',
  'jiomart': '#1E40AF',
  'myntra': '#F43397',
  'vijay sales': '#E31E24',
  'reliance digital': '#E42529',
};

const normalizePlatform = (platform?: string) => (platform || 'Unknown').toLowerCase();

const getColor = (platform?: string) =>
  PLATFORM_COLORS[normalizePlatform(platform)] || '#7C3AED';

const getInitials = (platform?: string) => {
  const value = platform || 'Unknown';
  const words = value.split(' ').filter((word) => /\w/.test(word)); // "Marks & Spencer" is MS
  return words.length > 1
    ? words.map(w => w[0]).join('').toUpperCase().slice(0, 2)
    : value.slice(0, 2).toUpperCase();
};

export const PlatformBadge: React.FC<PlatformBadgeProps> = ({ platform, size = 'sm' }) => {
  const color = getColor(platform);
  const sz = size === 'md' ? 32 : 22;
  const fs = size === 'md' ? 12 : 9;

  return (
    <View style={[styles.badge, { width: sz, height: sz, backgroundColor: color + '25', borderColor: color + '50' }]}>
      <Text style={[styles.text, { fontSize: fs, color }]}>{getInitials(platform)}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    borderRadius: RADIUS.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontFamily: 'Inter_600SemiBold',
    letterSpacing: 0.5,
  },
});
