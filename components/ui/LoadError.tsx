/**
 * LoadError — Says that a screen could not load, so a failure never looks like an empty result.
 */
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, RADIUS, SPACING } from '../../constants/design-system';
import { SquishButton } from './SquishButton';

/** Keep messages that tell the customer to log in; replace technical ones. */
export const describeLoadError = (error: any, what: string): string =>
  /log in/i.test(error?.message || '')
    ? error.message
    : `We could not load ${what}. Check your internet connection and try again.`;

export const LoadError: React.FC<{ message: string; onRetry: () => void }> = ({ message, onRetry }) => (
  <View style={styles.box} accessibilityRole="alert">
    <Ionicons name="cloud-offline-outline" size={40} color={COLORS.warning} />
    <Text style={styles.text}>{message}</Text>
    <SquishButton style={styles.button} onPress={onRetry}>
      <Text style={styles.buttonText}>Try again</Text>
    </SquishButton>
  </View>
);

const styles = StyleSheet.create({
  box: { alignItems: 'center', gap: SPACING.md, paddingVertical: SPACING.xl },
  text: { ...FONTS.body, color: COLORS.textSecondary, textAlign: 'center' },
  button: { paddingHorizontal: SPACING.lg, paddingVertical: SPACING.sm, borderRadius: RADIUS.pill, borderWidth: 1, borderColor: COLORS.info },
  buttonText: { ...FONTS.button, color: COLORS.info },
});
