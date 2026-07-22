import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { Screen } from '../../src/components/Screen';
import { Card } from '../../src/components/Card';
import { colors, font, radius, spacing } from '../../src/theme';
import { useStore } from '../../src/lib/store';
import { relativeTime } from '../../src/lib/format';
import { FLOW_LABEL, classifyFlow } from '../../src/lib/coach';
import { tap } from '../../src/components/haptics';
import { FREE_SHOT_LIMIT } from '../../src/lib/types';

function scoreColor(s: number) {
  if (s >= 85) return colors.success;
  if (s >= 60) return colors.crema;
  if (s >= 35) return colors.warn;
  return colors.danger;
}

const TASTE_DOT: Record<string, string> = {
  sour: colors.sour,
  slightlySour: '#8FD0C0',
  balanced: colors.balanced,
  slightlyBitter: '#E0A05C',
  bitter: colors.bitter,
};

export default function History() {
  const { state } = useStore();
  const [filter, setFilter] = useState<'all' | 'good'>('all');

  const beanName = (id?: string) => state.beans.find((b) => b.id === id)?.name ?? 'No bean';

  const shots = useMemo(() => {
    const arr = [...state.shots].sort((a, b) => b.createdAt - a.createdAt);
    return filter === 'good' ? arr.filter((s) => (s.score ?? 0) >= 80) : arr;
  }, [state.shots, filter]);

  const locked = !state.settings.isPro;

  return (
    <Screen>
      <Animated.View entering={FadeIn} style={styles.header}>
        <View>
          <Text style={styles.kicker}>JOURNAL</Text>
          <Text style={styles.title}>Shot history</Text>
        </View>
        <View style={styles.segment}>
          {(['all', 'good'] as const).map((f) => (
            <Pressable key={f} onPress={() => { tap(); setFilter(f); }} style={[styles.segBtn, filter === f && styles.segActive]}>
              <Text style={[styles.segTxt, filter === f && styles.segTxtActive]}>{f === 'all' ? 'All' : 'Best'}</Text>
            </Pressable>
          ))}
        </View>
      </Animated.View>

      {shots.length === 0 ? (
        <Card style={{ marginTop: spacing.xl, alignItems: 'center', paddingVertical: 36 }}>
          <Ionicons name="albums-outline" size={30} color={colors.textFaint} />
          <Text style={styles.emptyTitle}>No shots yet</Text>
          <Text style={styles.emptySub}>Pull your first shot and it’ll show up here with its score.</Text>
        </Card>
      ) : (
        shots.map((s, i) => {
          const blurred = locked && i >= FREE_SHOT_LIMIT;
          const flow = classifyFlow(s.timeSec, [state.settings.targetTimeLo, state.settings.targetTimeHi]);
          return (
            <Animated.View key={s.id} entering={FadeInDown.delay(Math.min(i, 8) * 50).springify().damping(16)}>
              <Pressable
                onPress={() => {
                  tap();
                  if (blurred) router.push('/paywall');
                  else router.push(`/shot/${s.id}`);
                }}
              >
                <Card style={{ marginBottom: 10 }} padded={false}>
                  <View style={styles.shotRow}>
                    <View style={[styles.scorePill, { borderColor: scoreColor(s.score ?? 0) }]}>
                      <Text style={[styles.scoreNum, { color: scoreColor(s.score ?? 0) }]}>{blurred ? '••' : s.score ?? '—'}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.shotBean} numberOfLines={1}>
                        {blurred ? 'Locked shot' : beanName(s.beanId)}
                      </Text>
                      <Text style={styles.shotMeta}>
                        1:{(s.yieldOut / s.doseIn).toFixed(1)} · {s.timeSec}s · {FLOW_LABEL[flow]} · {relativeTime(s.createdAt)}
                      </Text>
                    </View>
                    {s.taste ? <View style={[styles.tasteDot, { backgroundColor: TASTE_DOT[s.taste] }]} /> : null}
                    <Ionicons name="chevron-forward" size={16} color={colors.textFaint} />
                  </View>
                </Card>
              </Pressable>
            </Animated.View>
          );
        })
      )}

      {locked && state.shots.length > FREE_SHOT_LIMIT ? (
        <Pressable onPress={() => { tap(); router.push('/paywall'); }}>
          <Card style={{ borderColor: 'rgba(231,180,119,0.3)' }}>
            <View style={styles.lockRow}>
              <Ionicons name="lock-closed" size={18} color={colors.crema} />
              <Text style={styles.lockTxt}>Unlock your full journal history with Pro.</Text>
              <Ionicons name="arrow-forward" size={16} color={colors.crema} />
            </View>
          </Card>
        </Pressable>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: spacing.lg },
  kicker: { color: colors.textFaint, fontSize: 12, fontWeight: font.bold, letterSpacing: 1 },
  title: { color: colors.text, fontSize: 28, fontWeight: font.black, letterSpacing: -0.6, marginTop: 3 },
  segment: { flexDirection: 'row', backgroundColor: colors.surface2, borderRadius: radius.pill, padding: 4, borderWidth: 1, borderColor: colors.border },
  segBtn: { paddingHorizontal: 16, paddingVertical: 7, borderRadius: radius.pill },
  segActive: { backgroundColor: colors.surface3 },
  segTxt: { color: colors.textDim, fontSize: 13, fontWeight: font.semibold },
  segTxtActive: { color: colors.crema },
  shotRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  scorePill: { width: 46, height: 46, borderRadius: 14, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  scoreNum: { fontSize: 17, fontWeight: font.black, fontVariant: ['tabular-nums'] },
  shotBean: { color: colors.text, fontSize: 15.5, fontWeight: font.bold },
  shotMeta: { color: colors.textDim, fontSize: 12.5, marginTop: 3 },
  tasteDot: { width: 10, height: 10, borderRadius: 5 },
  emptyTitle: { color: colors.text, fontSize: 17, fontWeight: font.bold, marginTop: spacing.md },
  emptySub: { color: colors.textDim, fontSize: 13.5, textAlign: 'center', marginTop: 5, lineHeight: 19, paddingHorizontal: 20 },
  lockRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  lockTxt: { color: colors.text, fontSize: 13.5, fontWeight: font.medium, flex: 1 },
});
