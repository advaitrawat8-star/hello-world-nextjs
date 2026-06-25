import React from 'react';
import { StyleSheet, View, ViewProps, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, gradients, radius, shadow, spacing } from '../theme';

interface Props extends ViewProps {
  children: React.ReactNode;
  style?: ViewStyle | ViewStyle[];
  padded?: boolean;
  glow?: boolean;
}

export function Card({ children, style, padded = true, glow, ...rest }: Props) {
  return (
    <View style={[styles.wrap, glow && shadow.glow, style]} {...rest}>
      <LinearGradient colors={gradients.card} style={StyleSheet.absoluteFill} />
      <View style={padded ? styles.padded : undefined}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    ...shadow.card,
  },
  padded: { padding: spacing.lg },
});
