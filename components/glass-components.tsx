import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { COLORS, GRADIENTS, SPACING, RADIUS, FONT_SIZES } from '@/constants/theme';
import LinearGradient from 'react-native-linear-gradient';

interface GlassCardProps {
  children?: React.ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
  gradient?: string[];
}

/**
 * Glass-morphism Card Component
 * - Blurred glass effect with semi-transparent background
 * - Vibrant gradient option
 * - Touch feedback
 */
export const GlassCard: React.FC<GlassCardProps> = ({ 
  children, 
  style, 
  onPress,
  gradient 
}) => {
  const content = (
    <View style={[styles.card, style]}>
      {children}
    </View>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
        {gradient ? (
          <LinearGradient
            colors={gradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[styles.card, style]}
          >
            {children}
          </LinearGradient>
        ) : content}
      </TouchableOpacity>
    );
  }

  return gradient ? (
    <LinearGradient
      colors={gradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.card, style]}
    >
      {children}
    </LinearGradient>
  ) : content;
};

interface GradientButtonProps {
  label: string;
  onPress: () => void;
  gradient?: string[];
  loading?: boolean;
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg';
  icon?: string;
  style?: ViewStyle;
}

/**
 * Gradient Button Component
 * - Vibrant gradient background
 * - Loading state with spinner
 * - Disabled state
 * - Multiple sizes
 */
export const GradientButton: React.FC<GradientButtonProps> = ({
  label,
  onPress,
  gradient = GRADIENTS.primary,
  loading = false,
  disabled = false,
  size = 'md',
  icon,
  style,
}) => {
  const sizeStyles = {
    sm: { paddingVertical: SPACING.sm, paddingHorizontal: SPACING.md },
    md: { paddingVertical: SPACING.md, paddingHorizontal: SPACING.lg },
    lg: { paddingVertical: SPACING.lg, paddingHorizontal: SPACING.xl },
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={loading || disabled}
      activeOpacity={0.8}
    >
      <LinearGradient
        colors={disabled ? ['#4B5563', '#2D3748'] : gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.button, sizeStyles[size], style]}
      >
        <Text style={[styles.buttonText, disabled && { opacity: 0.7 }]}>
          {icon && `${icon} `}
          {loading ? '⏳' : label}
        </Text>
      </LinearGradient>
    </TouchableOpacity>
  );
};

interface StatCardProps {
  label: string;
  value: string;
  subtext?: string;
  icon: string;
  gradient?: string[];
  onPress?: () => void;
}

/**
 * Stat Card Component
 * - Display KPI with icon
 * - Optional subtext
 * - Gradient background
 */
export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  subtext,
  icon,
  gradient = GRADIENTS.accent,
  onPress,
}) => {
  return (
    <TouchableOpacity 
      onPress={onPress}
      activeOpacity={0.8}
      style={styles.statCardContainer}
    >
      <LinearGradient
        colors={gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.statCard}
      >
        <Text style={styles.statIcon}>{icon}</Text>
        <Text style={styles.statValue}>{value}</Text>
        <Text style={styles.statLabel}>{label}</Text>
        {subtext && <Text style={styles.statSubtext}>{subtext}</Text>}
      </LinearGradient>
    </TouchableOpacity>
  );
};

interface PriceChangeProps {
  oldPrice: number;
  newPrice: number;
  currency?: string;
}

/**
 * Price Change Badge Component
 * - Shows price drop/increase percentage
 * - Color coded (green for drops, red for increases)
 */
export const PriceChange: React.FC<PriceChangeProps> = ({
  oldPrice,
  newPrice,
  currency = '$',
}) => {
  const change = ((newPrice - oldPrice) / oldPrice) * 100;
  const isDropped = change < 0;
  const color = isDropped ? COLORS.green : COLORS.red;
  const arrow = isDropped ? '↓' : '↑';

  return (
    <LinearGradient
      colors={isDropped ? GRADIENTS.success : GRADIENTS.error}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.priceChangeContainer}
    >
      <Text style={styles.priceChangeText}>
        {arrow} {Math.abs(change).toFixed(1)}%
      </Text>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  // Glass Card
  card: {
    backgroundColor: COLORS.glassLight,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    overflow: 'hidden',
  },

  // Gradient Button
  button: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderRadius: RADIUS.lg,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.shadowColor,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  buttonText: {
    color: COLORS.text,
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
  },

  // Stat Card
  statCardContainer: {
    flex: 1,
  },
  statCard: {
    borderRadius: RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    minHeight: 140,
    justifyContent: 'space-between',
  },
  statIcon: {
    fontSize: FONT_SIZES['4xl'],
    marginBottom: SPACING.sm,
  },
  statValue: {
    fontSize: FONT_SIZES['3xl'],
    fontWeight: '700',
    color: COLORS.text,
  },
  statLabel: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textMuted,
    marginTop: SPACING.xs,
  },
  statSubtext: {
    fontSize: FONT_SIZES.xs,
    color: COLORS.textMuted,
    marginTop: SPACING.xs,
  },

  // Price Change Badge
  priceChangeContainer: {
    borderRadius: RADIUS.full,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    alignSelf: 'flex-start',
  },
  priceChangeText: {
    color: COLORS.text,
    fontSize: FONT_SIZES.sm,
    fontWeight: '700',
  },
});

export default {
  GlassCard,
  GradientButton,
  StatCard,
  PriceChange,
};
