/**
 * SkeletonLoader — Shimmer loading skeleton
 */
import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, RADIUS } from '../../constants/design-system';

interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  width = '100%',
  height = 20,
  borderRadius = RADIUS.sm,
  style,
}) => {
  const shimmerAnim = useRef(new Animated.Value(-1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.timing(shimmerAnim, {
        toValue: 1,
        duration: 1500,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  const translateX = shimmerAnim.interpolate({
    inputRange: [-1, 1],
    outputRange: [-200, 200],
  });

  return (
    <View
      style={[
        { width: width as any, height, borderRadius, backgroundColor: COLORS.bgElevated, overflow: 'hidden' },
        style,
      ]}
    >
      <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ translateX }] }]}>
        <LinearGradient
          colors={['transparent', 'rgba(255,255,255,0.06)', 'transparent']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
    </View>
  );
};

/** Skeleton for a full card */
export const SkeletonCard: React.FC = () => (
  <View style={skStyles.card}>
    <Skeleton height={140} borderRadius={RADIUS.lg} />
    <View style={skStyles.row}>
      <Skeleton width={120} height={16} />
      <Skeleton width={60} height={16} />
    </View>
    <Skeleton width="80%" height={12} style={{ marginTop: 8 }} />
    <Skeleton width="50%" height={12} style={{ marginTop: 6 }} />
  </View>
);

const skStyles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.bgCard,
    borderRadius: RADIUS.lg,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});
