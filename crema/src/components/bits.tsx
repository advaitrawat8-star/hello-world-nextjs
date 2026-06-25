import React from 'react';
import { StyleSheet, Text, View, ViewStyle, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, font, gradients, radius } from '../theme';

export function Tag({ label, tone = 'neutral' }: { label: string; tone?: 'neutral' | 'gold' | 'good' | 'warn' | 'bad' }) {
  const map: Record<string, { bg: string; fg: string }> = {
    neutral: { bg: colors.surface3, fg: colors.textDim },
    gold: { bg: 'rgba(231,180,119,0.16)', fg: colors.crema },
    good: { bg: 'rgba(116,199,154,0.16)', fg: colors.success },
    warn: { bg: 'rgba(232,180,92,0.16)', fg: colors.warn },
    bad: { bg: 'rgba(226,120,92,0.16)', fg: colors.danger },
  };
  const c = map[tone];
  return (
    <View style={[styles.tag, { backgroundColor: c.bg }]}>
      <Text style={[styles.tagTxt, { color: c.fg }]}>{label}</Text>
    </View>
  );
}

export function ProBadge() {
  return (
    <LinearGradient colors={gradients.crema} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.pro}>
      <Text style={styles.proTxt}>PRO</Text>
    </LinearGradient>
  );
}

export function Label({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <Text style={[styles.label, style as any]}>{children}</Text>;
}

export function Divider() {
  return <View style={styles.divider} />;
}

export function StatBlock({ value, unit, label }: { value: string; unit?: string; label: string }) {
  return (
    <View style={{ alignItems: 'flex-start' }}>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 3 }}>
        <Text style={styles.statValue}>{value}</Text>
        {unit ? <Text style={styles.statUnit}>{unit}</Text> : null}
      </View>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

export function IconPill({ children, onPress }: { children: React.ReactNode; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} style={styles.iconPill} hitSlop={8}>
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tag: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: radius.pill, alignSelf: 'flex-start' },
  tagTxt: { fontSize: 11.5, fontWeight: font.bold, letterSpacing: 0.3 },
  pro: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.pill },
  proTxt: { fontSize: 10.5, fontWeight: font.black, color: '#2A1B0C', letterSpacing: 1 },
  label: { fontSize: 12.5, fontWeight: font.semibold, color: colors.textDim, letterSpacing: 0.5, textTransform: 'uppercase' },
  divider: { height: 1, backgroundColor: colors.border, marginVertical: 4 },
  statValue: { fontSize: 24, fontWeight: font.black, color: colors.text, letterSpacing: -0.5, fontVariant: ['tabular-nums'] },
  statUnit: { fontSize: 13, fontWeight: font.semibold, color: colors.textDim },
  statLabel: { fontSize: 12, color: colors.textFaint, fontWeight: font.medium, marginTop: 2 },
  iconPill: {
    width: 42,
    height: 42,
    borderRadius: radius.pill,
    backgroundColor: colors.surface2,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
