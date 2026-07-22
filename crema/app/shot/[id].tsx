import React, { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, Alert } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { colors, font, gradients, radius, spacing } from '../../src/theme';
import { Card } from '../../src/components/Card';
import { Button } from '../../src/components/Button';
import { ScoreRing } from '../../src/components/ScoreRing';
import { StatBlock, Tag } from '../../src/components/bits';
import { useStore } from '../../src/lib/store';
import { coach, FLOW_LABEL, TASTE_OPTIONS } from '../../src/lib/coach';
import { relativeTime } from '../../src/lib/format';
import { tap, warn } from '../../src/components/haptics';

export default function ShotDetail() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, deleteShot } = useStore();
  const shot = state.shots.find((s) => s.id === id);
  const bean = state.beans.find((b) => b.id === shot?.beanId);

  const result = useMemo(
    () =>
      shot
        ? coach({
            doseIn: shot.doseIn,
            yieldOut: shot.yieldOut,
            timeSec: shot.timeSec,
            targetRatio: shot.targetRatio,
            taste: shot.taste,
            targetTime: [state.settings.targetTimeLo, state.settings.targetTimeHi],
          })
        : null,
    [shot, state.settings],
  );

  if (!shot || !result) {
    return (
      <View style={[styles.root, { paddingTop: insets.top + 40 }]}>
        <LinearGradient colors={gradients.screen} style={StyleSheet.absoluteFill} />
        <Text style={styles.missing}>This shot no longer exists.</Text>
        <Pressable onPress={() => router.back()} style={{ alignSelf: 'center', marginTop: 16 }}>
          <Text style={{ color: colors.crema, fontWeight: font.bold }}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  const tasteLabel = TASTE_OPTIONS.find((t) => t.key === shot.taste)?.label;

  const onDelete = () => {
    warn();
    Alert.alert('Delete shot?', 'This can’t be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteShot(shot.id);
          router.back();
        },
      },
    ]);
  };

  return (
    <View style={styles.root}>
      <LinearGradient colors={gradients.screen} style={StyleSheet.absoluteFill} />
      <View style={[styles.head, { paddingTop: insets.top + 6 }]}>
        <Pressable onPress={() => router.back()} hitSlop={10} style={styles.iconBtn}>
          <Ionicons name="chevron-back" size={22} color={colors.text} />
        </Pressable>
        <Text style={styles.headTitle}>Shot detail</Text>
        <Pressable onPress={onDelete} hitSlop={10} style={styles.iconBtn}>
          <Ionicons name="trash-outline" size={19} color={colors.danger} />
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: spacing.lg, paddingBottom: insets.bottom + 40 }}>
        <Animated.View entering={FadeIn} style={{ alignItems: 'center', marginVertical: spacing.md }}>
          <ScoreRing score={result.score} size={150} />
          <Text style={styles.bean}>{bean?.name ?? 'No bean'}</Text>
          <Text style={styles.when}>{relativeTime(shot.createdAt)} · target 1:{shot.targetRatio.toFixed(1)}</Text>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(60).springify().damping(16)}>
          <Card>
            <View style={styles.grid}>
              <StatBlock value={result.ratioLabel} label="brew ratio" />
              <StatBlock value={`${shot.timeSec}`} unit="s" label="time" />
              <StatBlock value={FLOW_LABEL[result.flow]} label="flow" />
            </View>
            <View style={[styles.grid, { marginTop: spacing.lg }]}>
              <StatBlock value={`${shot.doseIn}`} unit="g" label="dose in" />
              <StatBlock value={`${shot.yieldOut}`} unit="g" label="yield out" />
              <StatBlock value={shot.grind ?? '—'} label="grind" />
            </View>
            {(shot.tempC || tasteLabel) && (
              <View style={styles.tagRow}>
                {shot.tempC ? <Tag label={`${shot.tempC}°C`} /> : null}
                {tasteLabel ? <Tag label={`Tasted: ${tasteLabel}`} tone="gold" /> : null}
              </View>
            )}
          </Card>
        </Animated.View>

        <Text style={styles.sectionLabel}>COACH</Text>
        <Animated.View entering={FadeInDown.delay(120).springify().damping(16)}>
          <Card style={{ borderColor: 'rgba(231,180,119,0.22)' }}>
            <Text style={styles.verdict}>{result.verdict}</Text>
          </Card>
        </Animated.View>

        {result.adjustments.map((a, i) => (
          <Animated.View key={a.key} entering={FadeInDown.delay(170 + i * 70).springify().damping(16)}>
            <Card style={{ marginTop: 10 }}>
              <View style={styles.adjRow}>
                <View style={[styles.adjNum, i === 0 && a.direction !== 'hold' && { backgroundColor: 'rgba(231,180,119,0.16)' }]}>
                  <Ionicons name={iconFor(a.direction)} size={16} color={i === 0 ? colors.crema : colors.textDim} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.adjTitle}>{a.title}</Text>
                  <Text style={styles.adjDetail}>{a.detail}</Text>
                </View>
              </View>
            </Card>
          </Animated.View>
        ))}

        <View style={{ marginTop: spacing.xl }}>
          <Button
            label="Repeat with these settings"
            icon={<Ionicons name="refresh" size={18} color="#26190C" />}
            onPress={() => { tap(); router.replace('/pull'); }}
          />
        </View>
      </ScrollView>
    </View>
  );
}

function iconFor(dir: string): any {
  switch (dir) {
    case 'finer': return 'remove-circle-outline';
    case 'coarser': return 'add-circle-outline';
    case 'hotter': return 'flame-outline';
    case 'cooler': return 'snow-outline';
    case 'shorter': return 'contract-outline';
    case 'longer': return 'expand-outline';
    case 'hold': return 'checkmark-circle';
    default: return 'options-outline';
  }
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.lg, paddingBottom: 8 },
  iconBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: colors.surface2, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border },
  headTitle: { color: colors.text, fontSize: 16, fontWeight: font.bold },
  bean: { color: colors.text, fontSize: 19, fontWeight: font.bold, marginTop: spacing.md },
  when: { color: colors.textDim, fontSize: 13, marginTop: 3 },
  grid: { flexDirection: 'row', justifyContent: 'space-between' },
  tagRow: { flexDirection: 'row', gap: 8, marginTop: spacing.lg, flexWrap: 'wrap' },
  sectionLabel: { color: colors.textDim, fontSize: 12, fontWeight: font.bold, letterSpacing: 1, marginTop: spacing.xl, marginBottom: spacing.sm },
  verdict: { color: colors.text, fontSize: 16.5, fontWeight: font.semibold, lineHeight: 23 },
  adjRow: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  adjNum: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.surface3, alignItems: 'center', justifyContent: 'center' },
  adjTitle: { color: colors.text, fontSize: 15.5, fontWeight: font.bold },
  adjDetail: { color: colors.textDim, fontSize: 13.5, lineHeight: 19, marginTop: 4 },
  missing: { color: colors.textDim, textAlign: 'center', fontSize: 15 },
});
