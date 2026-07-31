import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { getUser } from '../utils/auth';
import { COLORS } from '../constants/design-system';

export default function Index() {
  const router = useRouter();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    async function checkAuth() {
      const user = await getUser();
      if (user) {
        // User is logged in, go to tabs
        router.replace('/(tabs)');
      } else {
        // No user, go to login
        router.replace('/login');
      }
      setIsReady(true);
    }
    
    checkAuth();
  }, []);

  // Show a loading spinner while checking auth
  if (!isReady) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color={COLORS.info} />
      </View>
    );
  }

  return null;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.bg,
  },
});
