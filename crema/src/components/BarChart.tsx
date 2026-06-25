import React, { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withTiming, Easing } from 'react-native-reanimated';
import { colors, font, radius } from '../theme';

export interface Bar {
  label: string;
  value: number; // 0..1 normalised height
  color?: string;
  caption?: string;
}

function AnimatedBar({ bar, index, height }: { bar: Bar; index: number; height: number }) {
  const h = useSharedValue(0);
  useEffect(() => {
    h.value = withDelay(index * 70, withTiming(Math.max(0.04, bar.value), { duration: 650, easing: Easing.out(Easing.cubic) }));
  }, [bar.value]);
  const style = useAnimatedStyle(() => ({ height: h.value * height }));
  return (
    <View style={styles.col}>
      {bar.caption ? <Text style={styles.caption}>{bar.caption}</Text> : null}
      <View style={[styles.barTrack, { height }]}>
        <Animated.View style={[styles.bar, { backgroundColor: bar.color ?? colors.crema }, style]} />
      </View>
      <Text style={styles.label} numberOfLines={1}>
        {bar.label}
      </Text>
    </View>
  );
}

export function BarChart({ bars, height = 120 }: { bars: Bar[]; height?: number }) {
  return (
    <View style={styles.row}>
      {bars.map((b, i) => (
        <AnimatedBar key={i} bar={b} index={i} height={height} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 8 },
  col: { flex: 1, alignItems: 'center', gap: 6 },
  barTrack: { width: '74%', justifyContent: 'flex-end', borderRadius: radius.sm, overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.04)' },
  bar: { width: '100%', borderRadius: radius.sm },
  label: { fontSize: 10.5, color: colors.textFaint, fontWeight: font.medium },
  caption: { fontSize: 10.5, color: colors.textDim, fontWeight: font.bold, fontVariant: ['tabular-nums'] },
});
