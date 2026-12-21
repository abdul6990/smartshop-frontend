/**
 * SquishButton — Adds "Digital Texture" and tactile squishy physics to presses.
 */
import React, { useRef } from 'react';
import { AccessibilityRole, Animated, Pressable, ViewStyle, StyleProp } from 'react-native';

interface SquishButtonProps {
  onPress: () => void | Promise<void>;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  scaleTo?: number;
  disabled?: boolean;
  /** Screen readers call it a button, unless another role is given, such as 'link' for a store page. */
  accessibilityRole?: AccessibilityRole;
  /** Needed when the button shows only an icon, or when its text alone is unclear. */
  accessibilityLabel?: string;
}

export const SquishButton: React.FC<SquishButtonProps> = ({
  onPress, children, style, scaleTo = 0.95, disabled, accessibilityRole = 'button', accessibilityLabel,
}) => {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    if (disabled) return;
    Animated.spring(scale, {
      toValue: scaleTo,
      useNativeDriver: true,
      speed: 20,
      bounciness: 10,
    }).start();
  };

  const handlePressOut = () => {
    if (disabled) return;
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 20,
      bounciness: 12, // Extra bounce for the "squishy" / tactile feel
    }).start();
  };

  return (
    <Pressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled}
      accessibilityRole={accessibilityRole}
      accessibilityLabel={accessibilityLabel}
    >
      <Animated.View style={[style, { transform: [{ scale }], opacity: disabled ? 0.6 : 1 }]}>
        {children}
      </Animated.View>
    </Pressable>
  );
};

