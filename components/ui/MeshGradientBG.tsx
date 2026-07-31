/**
 * MeshGradientBG — Full-screen animated background
 */
import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '../../constants/design-system';

export const MeshGradientBG = () => {
  const anim1 = useRef(new Animated.Value(0)).current;
  const anim2 = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const mkLoop = (anim: Animated.Value, dur: number) => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(anim, { toValue: 1, duration: dur, useNativeDriver: true }),
          Animated.timing(anim, { toValue: 0, duration: dur, useNativeDriver: true }),
        ])
      ).start();
    };

    mkLoop(anim1, 15000);
    mkLoop(anim2, 20000);
  }, []);

  const scale1 = anim1.interpolate({ inputRange: [0, 1], outputRange: [1, 1.2] });
  const transX1 = anim1.interpolate({ inputRange: [0, 1], outputRange: [0, 50] });
  
  const scale2 = anim2.interpolate({ inputRange: [0, 1], outputRange: [1, 1.3] });
  const transY2 = anim2.interpolate({ inputRange: [0, 1], outputRange: [0, -60] });

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.blob1, { transform: [{ scale: scale1 }, { translateX: transX1 }] }]}>
        <LinearGradient colors={['#7C3AED40', '#00000000']} style={StyleSheet.absoluteFill} />
      </Animated.View>

      <Animated.View style={[styles.blob2, { transform: [{ scale: scale2 }, { translateY: transY2 }] }]}>
        <LinearGradient colors={['#06B6D430', '#00000000']} style={StyleSheet.absoluteFill} />
      </Animated.View>

      <Animated.View style={[styles.blob3, { transform: [{ scale: scale1 }, { translateY: transX1 }] }]}>
        <LinearGradient colors={['#EC489920', '#00000000']} style={StyleSheet.absoluteFill} />
      </Animated.View>
      
      {/* Base overlay for noise/darkening */}
      <View style={styles.overlay} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.bg,
    overflow: 'hidden',
  },
  blob1: {
    position: 'absolute',
    top: -100,
    right: -100,
    width: 400,
    height: 400,
    borderRadius: 200,
    opacity: 0.8,
  },
  blob2: {
    position: 'absolute',
    top: '30%',
    left: -150,
    width: 350,
    height: 350,
    borderRadius: 175,
    opacity: 0.8,
  },
  blob3: {
    position: 'absolute',
    bottom: -100,
    right: 50,
    width: 300,
    height: 300,
    borderRadius: 150,
    opacity: 0.8,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(6, 6, 11, 0.4)', // Dimming
  },
});
