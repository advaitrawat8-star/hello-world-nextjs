import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import Animated, {
  useAnimatedProps,
  useSharedValue,
  withTiming,
  Easing,
  useDerivedValue,
  runOnJS,
} from 'react-native-reanimated';
import { colors, font } from '../theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

interface Props {
  score: number; // 0-100
  size?: number;
  stroke?: number;
  label?: string;
}

function scoreColor(s: number): string {
  if (s >= 85) return colors.success;
  if (s >= 60) return colors.crema;
  if (s >= 35) return colors.warn;
  return colors.danger;
}

export function ScoreRing({ score, size = 132, stroke = 11, label = 'DIAL-IN' }: Props) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const progress = useSharedValue(0);
  const [shown, setShown] = React.useState(0);

  useEffect(() => {
    progress.value = withTiming(score / 100, { duration: 1100, easing: Easing.out(Easing.cubic) });
  }, [score]);

  const display = useDerivedValue(() => Math.round(progress.value * 100));
  useDerivedValue(() => {
    runOnJS(setShown)(display.value);
  });

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: c * (1 - progress.value),
  }));

  const col = scoreColor(score);

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={colors.surface3} strokeWidth={stroke} fill="none" />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={col}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          animatedProps={animatedProps}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <View style={styles.center}>
        <Text style={[styles.num, { color: col }]}>{shown}</Text>
        <Text style={styles.label}>{label}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { position: 'absolute', alignItems: 'center' },
  num: { fontSize: 40, fontWeight: font.black, letterSpacing: -1, fontVariant: ['tabular-nums'] },
  label: { fontSize: 10.5, fontWeight: font.bold, color: colors.textFaint, letterSpacing: 2, marginTop: -2 },
});
