/**
 * AnimatedPriceChart — SVG line chart with gradient fill
 */
import React, { useRef, useEffect } from 'react';
import { View, Animated, StyleSheet } from 'react-native';
import Svg, { Path, Defs, LinearGradient, Stop, Circle } from 'react-native-svg';
import { COLORS } from '../../constants/design-system';

const AnimatedPath = Animated.createAnimatedComponent(Path);

interface Point {
  date: string;
  price: number;
}

interface AnimatedPriceChartProps {
  data: Point[];
  width: number;
  height: number;
  color?: string;
}

export const AnimatedPriceChart: React.FC<AnimatedPriceChartProps> = ({
  data,
  width,
  height,
  color = COLORS.gradientPrimary[1],
}) => {
  const drawAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    drawAnim.setValue(0);
    Animated.timing(drawAnim, {
      toValue: 1,
      duration: 1000,
      useNativeDriver: true,
    }).start();
  }, [data]);

  if (!data || data.length === 0) return <View style={{ width, height }} />;

  const prices = data.map(d => d.price);
  const minPrice = Math.min(...prices) * 0.95;
  const maxPrice = Math.max(...prices) * 1.05;
  const rangeY = maxPrice - minPrice;

  // Simple scale
  const points = data.map((d, i) => {
    const x = (i / (data.length - 1 || 1)) * width;
    const y = height - ((d.price - minPrice) / rangeY) * height;
    return { x, y };
  });

  const pathStr = points.map((p, i) => (i === 0 ? `M ${p.x} ${p.y}` : `L ${p.x} ${p.y}`)).join(' ');
  const areaStr = `${pathStr} L ${width} ${height} L 0 ${height} Z`;

  return (
    <View style={{ width, height }}>
      <Svg width={width} height={height}>
        <Defs>
          <LinearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={color} stopOpacity="0.3" />
            <Stop offset="1" stopColor={color} stopOpacity="0.0" />
          </LinearGradient>
        </Defs>
        <Path d={areaStr} fill="url(#grad)" />
        <Path 
          d={pathStr} 
          fill="none" 
          stroke={color} 
          strokeWidth="2"
        />
        {/* Current price marker */}
        {points.length > 0 && (
           <Circle cx={points[points.length - 1].x} cy={points[points.length - 1].y} r="4" fill={color} />
        )}
      </Svg>
    </View>
  );
};
