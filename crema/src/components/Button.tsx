import React from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle, ActivityIndicator } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, font, gradients, radius, shadow } from '../theme';
import { press as hapticPress } from './haptics';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

interface Props {
  label: string;
  onPress?: () => void;
  variant?: Variant;
  icon?: React.ReactNode;
  disabled?: boolean;
  loading?: boolean;
  haptic?: boolean;
  style?: ViewStyle;
  size?: 'md' | 'lg';
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  disabled,
  loading,
  haptic = true,
  style,
  size = 'lg',
}: Props) {
  const scale = useSharedValue(1);
  const aStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const onIn = () => {
    scale.value = withTiming(0.96, { duration: 90 });
  };
  const onOut = () => {
    scale.value = withTiming(1, { duration: 140 });
  };
  const handle = () => {
    if (disabled || loading) return;
    if (haptic) hapticPress();
    onPress?.();
  };

  const isPrimary = variant === 'primary';
  const isDanger = variant === 'danger';
  const pad = size === 'lg' ? { paddingVertical: 17 } : { paddingVertical: 12 };

  const inner = (
    <View style={[styles.inner, pad]}>
      {loading ? (
        <ActivityIndicator color={isPrimary ? '#2A1B0C' : colors.text} />
      ) : (
        <>
          {icon}
          <Text
            style={[
              styles.label,
              size === 'md' && { fontSize: 14.5 },
              isPrimary && { color: '#26190C' },
              isDanger && { color: '#fff' },
            ]}
          >
            {label}
          </Text>
        </>
      )}
    </View>
  );

  return (
    <Animated.View style={[aStyle, isPrimary && shadow.glow, { borderRadius: radius.pill }, style]}>
      <Pressable
        onPressIn={onIn}
        onPressOut={onOut}
        onPress={handle}
        disabled={disabled || loading}
        style={[styles.base, disabled && { opacity: 0.45 }]}
      >
        {isPrimary ? (
          <LinearGradient colors={gradients.crema} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
        ) : isDanger ? (
          <LinearGradient colors={gradients.danger} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={StyleSheet.absoluteFill} />
        ) : (
          <View style={[StyleSheet.absoluteFill, variant === 'ghost' ? styles.ghost : styles.secondary]} />
        )}
        {inner}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  base: { borderRadius: radius.pill, overflow: 'hidden' },
  inner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, paddingHorizontal: 22 },
  label: { fontSize: 16, fontWeight: font.bold, color: colors.text, letterSpacing: 0.2 },
  secondary: { backgroundColor: colors.surface3, borderWidth: 1, borderColor: colors.borderStrong },
  ghost: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.border },
});
