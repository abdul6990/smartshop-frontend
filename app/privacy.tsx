/**
 * Privacy policy — open to everyone. Keep it true: update it whenever the app
 * stores something new or sends data to another company.
 */
import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, FONTS, PAGE_WIDTH, SPACING } from '../constants/design-system';
import { MeshGradientBG } from '../components/ui/MeshGradientBG';
import { SquishButton } from '../components/ui/SquishButton';

/** Shown to everyone. */
const CONTACT_EMAIL = 'smartshopai.help@gmail.com';
const UPDATED = '17 December 2026';

const SECTIONS: { title: string; lines: string[] }[] = [
  {
    title: 'What we store',
    lines: [
      'Your email address, so you can log in and get price alerts.',
      'The products on your wishlist, your target prices, and products you mark as bought.',
      'The price alerts made for you, and whether you want them by email.',
      'We do not ask for your name, phone number, address or payment details. You buy on the store’s own site.',
    ],
  },
  {
    title: 'How we use it',
    lines: [
      'To log you in, show your wishlist, and tell you when a price drops.',
      'We do not sell your data, and the app has no advertising trackers.',
      'We use your internet address, or your account if you are logged in, for a short time to stop misuse, such as too many searches.',
    ],
  },
  {
    title: 'Companies that help us run the app',
    lines: [
      'Supabase stores the data. Render runs our server, and Vercel delivers the app. Like most hosts, they can see technical details such as your internet address.',
      'Brevo sends our emails, so it receives your email address and the content of the email. Another email company may be used if Brevo is not available.',
      'Tavily helps find products, and Cohere writes the buying advice. They receive what you search for and the products found, but not your email address. Please do not type personal details in the search box.',
      'These companies may keep or process data outside India.',
    ],
  },
  {
    title: 'Store links',
    lines: [
      'Product pictures load from the stores, and buttons open the store’s site. The store then follows its own privacy policy.',
      'Some links may earn us a commission, at no extra cost to you.',
    ],
  },
  {
    title: 'On your device',
    lines: ['Your login is saved on your device for up to 30 days. Logging out removes it. On a shared device, please log out.'],
  },
  {
    title: 'How long we keep it, and how to delete it',
    lines: [
      'We keep your data until you delete your account.',
      'To delete it, open the Dashboard and choose “Delete my account” at the bottom. Your email address, wishlist and alerts are deleted from our database straight away.',
      'The companies above may keep backups, technical records and a record of sent emails for a limited time, under their own rules.',
      'Product prices stay, because they are not linked to you.',
    ],
  },
  {
    title: 'Age',
    lines: ['If you are under 18, please use SmartShop AI only with the permission of a parent or guardian.'],
  },
  {
    title: 'Contact and changes',
    lines: [
      `To ask a question, or to see or correct your data, write to ${CONTACT_EMAIL}.`,
      'If we change how we use your data, we will update this page and its date.',
    ],
  },
];

export default function Privacy() {
  const router = useRouter();
  return (
    <SafeAreaView style={styles.container}>
      <MeshGradientBG />
      <ScrollView contentContainerStyle={styles.content}>
        <SquishButton
          style={styles.back}
          onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
        >
          <Ionicons name="arrow-back" size={20} color={COLORS.textPrimary} />
          <Text style={styles.backText}>Back</Text>
        </SquishButton>
        <Text style={styles.title} accessibilityRole="header">Privacy policy</Text>
        <Text style={styles.line}>How SmartShop AI handles your data. Last updated {UPDATED}.</Text>
        {SECTIONS.map(({ title, lines }) => (
          <View key={title} style={styles.section}>
            <Text style={styles.heading} accessibilityRole="header">{title}</Text>
            {lines.map((line) => <Text key={line} style={styles.line}>{line}</Text>)}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  content: { ...PAGE_WIDTH, maxWidth: 680, padding: SPACING.lg, paddingBottom: SPACING.xxl, gap: SPACING.md },
  back: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: SPACING.sm, minHeight: 44 },
  backText: { ...FONTS.button, color: COLORS.textPrimary },
  title: { ...FONTS.h1, color: COLORS.textPrimary },
  section: { gap: SPACING.sm, marginTop: SPACING.md },
  heading: { ...FONTS.h3, color: COLORS.textPrimary },
  line: { ...FONTS.body, color: COLORS.textSecondary },
});
