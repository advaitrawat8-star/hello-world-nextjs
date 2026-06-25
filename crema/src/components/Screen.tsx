import React from 'react';
import { ScrollView, StyleSheet, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, gradients, spacing } from '../theme';

interface Props {
  children: React.ReactNode;
  scroll?: boolean;
  contentStyle?: ViewStyle;
  padTop?: boolean;
  footer?: React.ReactNode;
}

/** Full-bleed gradient backdrop with a faint warm "lamp" glow at the top. */
export function Screen({ children, scroll = true, contentStyle, padTop = true, footer }: Props) {
  const insets = useSafeAreaInsets();
  const top = padTop ? insets.top + spacing.sm : 0;

  const body = (
    <>
      {scroll ? (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            { paddingTop: top, paddingHorizontal: spacing.lg, paddingBottom: insets.bottom + 120 },
            contentStyle,
          ]}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1, paddingTop: top, paddingHorizontal: spacing.lg }, contentStyle]}>{children}</View>
      )}
      {footer}
    </>
  );

  return (
    <View style={styles.root}>
      <LinearGradient colors={gradients.screen} style={StyleSheet.absoluteFill} />
      <LinearGradient
        colors={['rgba(231,180,119,0.10)', 'transparent']}
        style={styles.glow}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
      />
      {body}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  glow: { position: 'absolute', top: 0, left: 0, right: 0, height: 260 },
});
