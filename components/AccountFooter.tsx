/**
 * AccountFooter — Privacy policy link and account deletion, at the end of the Dashboard.
 */
import React, { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { COLORS, FONTS, RADIUS, SPACING } from '../constants/design-system';
import { authAPI } from '../utils/api';
import { clearUser } from '../utils/auth';
import { SquishButton } from './ui/SquishButton';

const CONFIRM_WORD = 'DELETE';

export const AccountFooter: React.FC = () => {
  const router = useRouter();
  const [asking, setAsking] = useState(false);
  const [typed, setTyped] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const cancel = () => {
    setAsking(false);
    setTyped('');
    setError(null);
  };

  const deleteAccount = async () => {
    setDeleting(true);
    setError(null);
    try {
      await authAPI.deleteAccount();
      await clearUser();
      router.replace('/login?reason=deleted' as any);
    } catch {
      setError('We could not delete your account. Check your internet connection and try again.');
      setDeleting(false);
    }
  };

  return (
    <View style={styles.footer}>
      <TouchableOpacity onPress={() => router.push('/privacy' as any)} accessibilityRole="link">
        <Text style={styles.link}>Privacy policy</Text>
      </TouchableOpacity>

      {!asking ? (
        <TouchableOpacity onPress={() => setAsking(true)} accessibilityRole="button">
          <Text style={[styles.link, styles.danger]}>Delete my account</Text>
        </TouchableOpacity>
      ) : (
        <View style={styles.box}>
          <Text style={styles.title}>Delete your account?</Text>
          <Text style={styles.text}>
            This deletes your email address, wishlist and price alerts. It cannot be undone.
          </Text>
          <Text style={styles.text}>Type {CONFIRM_WORD} to confirm.</Text>
          <TextInput
            style={styles.input}
            value={typed}
            onChangeText={setTyped}
            autoCapitalize="characters"
            autoCorrect={false}
            editable={!deleting}
            accessibilityLabel={`Type ${CONFIRM_WORD} to confirm`}
          />
          {error ? <Text style={[styles.text, styles.danger]}>{error}</Text> : null}
          <View style={styles.buttons}>
            <SquishButton style={styles.button} onPress={cancel} disabled={deleting}>
              <Text style={styles.buttonText}>Keep my account</Text>
            </SquishButton>
            <SquishButton
              style={[styles.button, styles.deleteButton]}
              onPress={deleteAccount}
              disabled={deleting || typed.trim().toUpperCase() !== CONFIRM_WORD}
            >
              {deleting ? <ActivityIndicator color={COLORS.error} /> : <Text style={[styles.buttonText, styles.danger]}>Delete forever</Text>}
            </SquishButton>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  footer: { alignItems: 'center', gap: SPACING.md, marginTop: SPACING.lg },
  link: { ...FONTS.bodySmall, color: COLORS.textSecondary, textDecorationLine: 'underline' },
  danger: { color: COLORS.error },
  box: { width: '100%', gap: SPACING.md, padding: SPACING.lg, backgroundColor: COLORS.bgCard, borderRadius: RADIUS.lg, borderWidth: 1, borderColor: COLORS.error },
  title: { ...FONTS.h3, color: COLORS.textPrimary },
  text: { ...FONTS.bodySmall, color: COLORS.textSecondary },
  input: { height: 48, backgroundColor: COLORS.bg, borderRadius: RADIUS.md, paddingHorizontal: SPACING.md, ...FONTS.body, color: COLORS.textPrimary, borderWidth: 1, borderColor: COLORS.glassBorder },
  buttons: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.md },
  button: { minHeight: 44, justifyContent: 'center', paddingHorizontal: SPACING.lg, borderRadius: RADIUS.pill, borderWidth: 1, borderColor: COLORS.glassHighlight },
  deleteButton: { borderColor: COLORS.error },
  buttonText: { ...FONTS.button, color: COLORS.textPrimary },
});
