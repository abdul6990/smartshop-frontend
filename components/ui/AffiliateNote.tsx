import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { COLORS, FONTS, SPACING } from '../../constants/design-system';

interface AffiliateNoteProps {
  /** Items on screen; `url` is the plain store link and `buy_url` the one we open. */
  items: { url?: string; product_url?: string; buy_url?: string }[];
}

/** Tells customers about commission, only when a link on screen can earn one. */
export const AffiliateNote: React.FC<AffiliateNoteProps> = ({ items }) => {
  const earns = items.some((item) => item.buy_url && item.buy_url !== (item.url || item.product_url));
  if (!earns) return null;
  return (
    <Text style={styles.note}>
      We may earn a commission if you buy through our links, at no extra cost to you.
    </Text>
  );
};

const styles = StyleSheet.create({
  note: { ...FONTS.caption, color: COLORS.textSecondary, fontSize: 12, textAlign: 'center', marginTop: SPACING.md },
});
