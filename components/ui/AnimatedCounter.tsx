/**
 * AnimatedCounter — Numbers animate from 0 to target on mount
 */
import React, { useEffect, useRef } from 'react';
import { Text, Animated, TextStyle, StyleProp } from 'react-native';

interface AnimatedCounterProps {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  duration?: number;
  style?: StyleProp<TextStyle>;
}

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  value,
  prefix = '',
  suffix = '',
  decimals = 0,
  duration = 1200,
  style,
}) => {
  const animRef = useRef(new Animated.Value(0)).current;
  const [display, setDisplay] = React.useState(`${prefix}0${suffix}`);

  useEffect(() => {
    animRef.setValue(0);
    Animated.timing(animRef, {
      toValue: value,
      duration,
      useNativeDriver: false,
    }).start();

    const listener = animRef.addListener(({ value: v }) => {
      setDisplay(`${prefix}${v.toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}${suffix}`);
    });

    return () => animRef.removeListener(listener);
  }, [value]);

  return <Text style={style} numberOfLines={1} adjustsFontSizeToFit>{display}</Text>;
};
