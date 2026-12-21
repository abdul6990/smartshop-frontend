import React from 'react';
import { View, StyleSheet, TouchableOpacity, Animated, Platform } from 'react-native';
import { Tabs } from 'expo-router';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { PAGE_WIDTH, COLORS, RADIUS, SHADOWS, SPACING } from '../../constants/design-system';

// Custom floating tab bar component
function TabBar({ state, descriptors, navigation }: any) {
  return (
    <View style={styles.tabBarContainer}>
      <BlurView intensity={20} tint="dark" style={styles.tabBar}>
        {state.routes.map((route: any, index: number) => {
          const { options } = descriptors[route.key];
          const isFocused = state.index === index;
          
          let iconName = 'ellipse';
          if (route.name === 'index') iconName = 'search';
          else if (route.name === 'explore') iconName = 'grid';
          else if (route.name === 'wishlist') iconName = 'heart';
          else if (route.name === 'deals') iconName = 'flame';
          else if (route.name === 'alerts') iconName = 'notifications';

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <TouchableOpacity
              key={route.key}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              accessibilityLabel={options.tabBarAccessibilityLabel ?? options.title}
              onPress={onPress}
              style={styles.tabItem}
            >
              {isFocused ? (
                <Animated.View style={[styles.activeTab, SHADOWS.glow(COLORS.gradientPrimary[0], 0.5)]}>
                  <LinearGradient
                    colors={COLORS.gradientPrimary}
                    style={StyleSheet.absoluteFillObject}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                  />
                  <Ionicons name={iconName as any} size={24} color="#FFF" />
                </Animated.View>
              ) : (
                <View style={styles.inactiveTab}>
                  <Ionicons name={iconName as any} size={24} color={COLORS.textSecondary} />
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </BlurView>
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: 'transparent' }, 
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Search',
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: 'Dashboard',
        }}
      />
      <Tabs.Screen
        name="wishlist"
        options={{
          title: 'Wishlist',
        }}
      />
      <Tabs.Screen
        name="deals"
        options={{
          title: 'Hot Deals',
        }}
      />
      <Tabs.Screen
        name="alerts"
        options={{
          title: 'Alerts',
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBarContainer: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 30 : 20,
    left: 20,
    right: 20,
    height: 70,
  },
  tabBar: {
    ...PAGE_WIDTH,
    flexDirection: 'row',
    height: '100%',
    borderRadius: RADIUS.full,
    backgroundColor: COLORS.bgGlass,
    borderWidth: 1,
    borderColor: COLORS.glassBorder,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: SPACING.sm,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeTab: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  inactiveTab: {
    width: 50,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
  },
});