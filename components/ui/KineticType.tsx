/**
 * KineticType — Dynamic, loud, sliding typography for hero text
 */
import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, StyleSheet, TextStyle } from 'react-native';

interface KineticTypeProps {
  words: string[];
  style?: TextStyle;
  interval?: number;
}

export const KineticType: React.FC<KineticTypeProps> = ({ words, style, interval = 2500 }) => {
  const anim = useRef(new Animated.Value(0)).current;
  const [index, setIndex] = React.useState(0);

  useEffect(() => {
    const loop = setInterval(() => {
      // Slide up and fade out
      Animated.timing(anim, {
        toValue: -1,
        duration: 300,
        useNativeDriver: true,
      }).start(() => {
        // Change word instantly, snap to bottom
        setIndex((prev) => (prev + 1) % words.length);
        anim.setValue(1);
        
        // Slide up into view
        Animated.timing(anim, {
          toValue: 0,
          duration: 400,
          useNativeDriver: true,
        }).start();
      });
    }, interval);

    return () => clearInterval(loop);
  }, [words, interval]);

  const translateY = anim.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: [-30, 0, 30]
  });

  const opacity = anim.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: [0, 1, 0]
  });

  return (
    <View style={styles.container}>
      <Animated.Text style={[style, { transform: [{ translateY }], opacity }]}>
        {words[index]}
      </Animated.Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: 50, // Enough to hold the text height without reflowing the layout
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  }
});
