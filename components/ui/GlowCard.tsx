/**
 * GlowCard — Glass card with configurable glow color
 */
import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, RADIUS, SHADOWS } from '../../constants/design-system';

interface GlowCardProps {
  children: React.ReactNode;
  glowColor?: string;
  intensity?: number;
  gradient?: readonly [string, string, ...string[]];
  style?: ViewStyle;
  noPadding?: boolean;
}

export const GlowCard: React.FC<GlowCardProps> = ({
  children,
  glowColor = COLORS.gradientPrimary[0],
  intensity = 0.2,
  gradient,
  style,
  noPadding,
}) => {
  return (
    <View style={[styles.outer, SHADOWS.glow(glowColor, intensity), style]}>
      {gradient ? (
        <LinearGradient
          colors={gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[styles.inner, noPadding && styles.noPad]}
        >
          {/* Top highlight edge */}
          <View style={styles.highlight} />
          {children}
        </LinearGradient>
      ) : (
        <View style={[styles.inner, styles.glass, noPadding && styles.noPad]}>
          <View style={styles.highlight} />
          {children}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  outer: {
    borderRadius: RADIUS.lg,
  },
  inner: {
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    padding: 16,
    overflow: 'hidden',
  },
  glass: {
    backgroundColor: COLORS.bgGlass,
  },
  highlight: {
    position: 'absolute',
    top: 0,
    left: 16,
    right: 16,
    height: 1,
    backgroundColor: COLORS.glassHighlight,
  },
  noPad: {
    padding: 0,
  },
});
