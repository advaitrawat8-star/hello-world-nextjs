import React from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, font, gradients, radius, spacing } from '../src/theme';
import { Card } from '../src/components/Card';
import { Stepper } from '../src/components/Stepper';
import { ProBadge } from '../src/components/bits';
import { useStore } from '../src/lib/store';
import { tap, warn } from '../src/components/haptics';

export default function Settings() {
  const insets = useSafeAreaInsets();
  const { state, updateSettings, resetAll } = useStore();
  const s = state.settings;

  const reset = () => {
    warn();
    Alert.alert('Reset all data?', 'This restores the sample beans and clears your shots.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reset', style: 'destructive', onPress: () => { resetAll(); router.back(); } },
    ]);
  };

  return (
    <View style={styles.root}>
      <LinearGradient colors={gradients.screen} style={StyleSheet.absoluteFill} />
      <View style={[styles.head, { paddingTop: insets.top + 6 }]}>
        <Pressable onPress={() => router.back()} hitSlop={10} style={styles.iconBtn}>
          <Ionicons name="close" size={22} color={colors.textDim} />
        </Pressable>
        <Text style={styles.headTitle}>Settings</Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: spacing.lg, paddingBottom: insets.bottom + 40 }}>
        {/* Pro status */}
        <Pressable onPress={() => { tap(); router.push('/paywall'); }}>
          <Card glow={!s.isPro}>
            <View style={styles.proRow}>
              <View style={styles.proIcon}>
                <Ionicons name={s.isPro ? 'checkmark-circle' : 'cafe'} size={22} color={colors.crema} />
              </View>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Text style={styles.proTitle}>{s.isPro ? 'Crema Pro' : 'Free plan'}</Text>
                  {s.isPro ? <ProBadge /> : null}
                </View>
                <Text style={styles.proSub}>{s.isPro ? `${s.proPlan ?? 'pro'} · all features unlocked` : 'Tap to unlock everything'}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textFaint} />
            </View>
          </Card>
        </Pressable>

        <Text style={styles.section}>BREW DEFAULTS</Text>
        <Card>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <Stepper label="Target ratio (1:x)" value={s.defaultTargetRatio} onChange={(v) => updateSettings({ defaultTargetRatio: v })} step={0.1} min={1} max={4} />
            <Stepper label="Default dose" value={s.defaultDose} onChange={(v) => updateSettings({ defaultDose: v })} step={0.5} min={5} max={30} suffix="g" />
          </View>
          <View style={{ flexDirection: 'row', gap: 12, marginTop: spacing.lg }}>
            <Stepper label="Window low" value={s.targetTimeLo} onChange={(v) => updateSettings({ targetTimeLo: Math.min(v, s.targetTimeHi - 1) })} step={1} min={15} max={40} suffix="s" precision={0} />
            <Stepper label="Window high" value={s.targetTimeHi} onChange={(v) => updateSettings({ targetTimeHi: Math.max(v, s.targetTimeLo + 1) })} step={1} min={20} max={50} suffix="s" precision={0} />
          </View>
          <Text style={styles.hint}>The coach scores extraction time against this window.</Text>
        </Card>

        <Text style={styles.section}>ABOUT</Text>
        <Card padded={false}>
          <Row icon="information-circle-outline" label="Version" value="1.0.0" />
          <Divider />
          <Row icon="server-outline" label="Cloud sync" value={state.settings.apiUrl || 'Local-first'} />
          <Divider />
          <Pressable onPress={reset}>
            <Row icon="refresh-outline" label="Reset all data" value="" danger />
          </Pressable>
        </Card>

        <Text style={styles.footer}>Crema — dial in the perfect shot.</Text>
      </ScrollView>
    </View>
  );
}

function Row({ icon, label, value, danger }: { icon: any; label: string; value: string; danger?: boolean }) {
  return (
    <View style={styles.row}>
      <Ionicons name={icon} size={19} color={danger ? colors.danger : colors.textDim} />
      <Text style={[styles.rowLabel, danger && { color: colors.danger }]}>{label}</Text>
      <Text style={styles.rowValue} numberOfLines={1}>{value}</Text>
    </View>
  );
}

function Divider() {
  return <View style={styles.divider} />;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.lg, paddingBottom: 8 },
  iconBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: colors.surface2, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border },
  headTitle: { color: colors.text, fontSize: 16, fontWeight: font.bold },
  proRow: { flexDirection: 'row', alignItems: 'center', gap: 13 },
  proIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: 'rgba(231,180,119,0.12)', alignItems: 'center', justifyContent: 'center' },
  proTitle: { color: colors.text, fontSize: 17, fontWeight: font.bold },
  proSub: { color: colors.textDim, fontSize: 13, marginTop: 2 },
  section: { color: colors.textDim, fontSize: 12, fontWeight: font.bold, letterSpacing: 1, marginTop: spacing.xl, marginBottom: spacing.sm },
  hint: { color: colors.textFaint, fontSize: 12.5, marginTop: spacing.md, lineHeight: 17 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: spacing.lg, paddingVertical: 15 },
  rowLabel: { color: colors.text, fontSize: 15, fontWeight: font.medium, flex: 1 },
  rowValue: { color: colors.textDim, fontSize: 13.5, maxWidth: 160 },
  divider: { height: 1, backgroundColor: colors.border, marginLeft: spacing.lg },
  footer: { color: colors.textFaint, fontSize: 13, textAlign: 'center', marginTop: spacing.xl, fontStyle: 'italic' },
});
