/**
 * Root Layout — Load fonts, splash screen, and wrap in theme
 */
import { useEffect } from 'react';
import { Stack } from 'expo-router';
import Head from 'expo-router/head';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import {
  useFonts,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import {
  SpaceGrotesk_400Regular,
  SpaceGrotesk_500Medium,
  SpaceGrotesk_600SemiBold,
  SpaceGrotesk_700Bold,
} from '@expo-google-fonts/space-grotesk';
import * as SplashScreen from 'expo-splash-screen';
import { API } from '../constants/api-config';

SplashScreen.preventAutoHideAsync();

/** What people see when somebody shares a link to the app, and in search results. */
const TITLE = 'SmartShop AI: real prices, and whether to buy or wait';
const DESCRIPTION =
  'Search a product to see its real price on Flipkart, Myntra and Vijay Sales, whether the discount is genuine, and if you should buy now or wait.';
const SHARE_PICTURE = 'https://smartshop-frontend-mu.vercel.app/share.png'; // public/share.png; must be a full address

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    SpaceGrotesk_400Regular,
    SpaceGrotesk_500Medium,
    SpaceGrotesk_600SemiBold,
    SpaceGrotesk_700Bold,
  });

  // The free server sleeps when nobody uses it. Wake it while the customer is still typing.
  useEffect(() => {
    fetch(API.health).catch((error) => console.warn('The server did not answer yet:', error));
  }, []);

  useEffect(() => {
    if (fontsLoaded) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded]);

  return (
    <>
      {/* Outside the font check, because the pages are built before any font has loaded */}
      <Head>
        <title>{TITLE}</title>
        <meta name="description" content={DESCRIPTION} />
        <meta property="og:type" content="website" />
        <meta property="og:site_name" content="SmartShop AI" />
        <meta property="og:title" content={TITLE} />
        <meta property="og:description" content={DESCRIPTION} />
        <meta property="og:image" content={SHARE_PICTURE} />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta name="twitter:card" content="summary_large_image" />
      </Head>
      {fontsLoaded ? (
        <GestureHandlerRootView style={{ flex: 1 }}>
          <StatusBar style="light" />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: '#06060B' },
              animation: 'fade',
            }}
          />
        </GestureHandlerRootView>
      ) : null}
    </>
  );
}
