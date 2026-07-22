import React, { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';
import { Screen } from '../../src/components/Screen';
import { Card } from '../../src/components/Card';
import { Button } from '../../src/components/Button';
import { ScoreRing } from '../../src/components/ScoreRing';
import { Tag, ProBadge, StatBlock } from '../../src/components/bits';
import { colors, font, radius, spacing } from '../../src/theme';
import { useCurrentBean, useStore, useShotsForBean } from '../../src/lib/store';
import { coach } from '../../src/lib/coach';
import { relativeTime, restStatus } from '../../src/lib/format';
import { tap } from '../../src/components/haptics';

export default function DialIn() {
  const { state } = useStore();
  const bean = useCurrentBean();
  const shots = useShotsForBean(bean?.id);
  const lastShot = shots[0] ?? state.shots[0];

  const lastCoach = useMemo(
    () =>
      lastShot
        ? coach({
            doseIn: lastShot.doseIn,
            yieldOut: lastShot.yieldOut,
            timeSec: lastShot.timeSec,
            targetRatio: lastShot.targetRatio,
            taste: lastShot.taste,
            targetTime: [state.settings.targetTimeLo, state.settings.targetTimeHi],
          })
        : null,
    [lastShot, state.settings],
  );

  const rest = restStatus(bean?.roastDate);
  const greeting = greetingFor();

  return (
    <Screen>
      <Animated.View entering={FadeIn.duration(400)} style={styles.header}>
        <View>
          <Text style={styles.kicker}>{greeting}</Text>
          <Text style={styles.title}>Let’s dial it in</Text>
        </View>
        <Pressable onPress={() => { tap(); router.push('/settings'); }} style={styles.gear}>
          <Ionicons name="settings-outline" size={20} color={colors.textDim} />
        </Pressable>
      </Animated.View>

      {/* Current bean */}
      <Animated.View entering={FadeInDown.delay(60).springify().damping(16)}>
        <Pressable onPress={() => { tap(); router.push('/(tabs)/beans'); }}>
          <Card>
            <View style={styles.beanRow}>
              <View style={styles.beanIcon}>
                <Ionicons name="cafe" size={20} color={colors.crema} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.label}>BREWING NOW</Text>
                <Text style={styles.beanName} numberOfLines={1}>
                  {bean ? bean.name : 'No bean selected'}
                </Text>
                <Text style={styles.beanMeta} numberOfLines={1}>
                  {bean ? `${bean.roaster}${bean.origin ? ' · ' + bean.origin : ''}` : 'Add a bag to begin'}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textFaint} />
            </View>
            {bean ? (
              <View style={styles.beanTags}>
                <Tag label={rest.label} tone={rest.tone === 'peak' ? 'good' : rest.tone === 'fading' ? 'warn' : 'gold'} />
                <Tag label={bean.roastLevel.replace('-', ' ')} />
              </View>
            ) : null}
          </Card>
        </Pressable>
      </Animated.View>

      {/* Last shot scorecard */}
      {lastShot && lastCoach ? (
        <Animated.View entering={FadeInDown.delay(140).springify().damping(16)}>
          <Pressable onPress={() => { tap(); router.push(`/shot/${lastShot.id}`); }}>
            <Card style={{ marginTop: spacing.lg }}>
              <View style={styles.scoreRow}>
                <ScoreRing score={lastCoach.score} />
                <View style={{ flex: 1, marginLeft: spacing.lg }}>
                  <Text style={styles.label}>LAST SHOT · {relativeTime(lastShot.createdAt)}</Text>
                  <Text style={styles.verdict}>{lastCoach.verdict}</Text>
                  <View style={styles.miniStats}>
                    <StatBlock value={lastCoach.ratioLabel} label="ratio" />
                    <StatBlock value={`${lastShot.timeSec}`} unit="s" label="time" />
                    <StatBlock value={`${lastShot.doseIn}`} unit="g" label="dose" />
                  </View>
                </View>
              </View>

              {lastCoach.primary && lastCoach.primary.direction !== 'hold' ? (
                <View style={styles.coachBox}>
                  <View style={styles.coachIcon}>
                    <Ionicons name="bulb" size={15} color={colors.crema} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.coachTitle}>Next: {lastCoach.primary.title}</Text>
                    <Text style={styles.coachDetail} numberOfLines={2}>
                      {lastCoach.primary.detail}
                    </Text>
                  </View>
                </View>
              ) : (
                <View style={[styles.coachBox, { borderColor: 'rgba(116,199,154,0.3)' }]}>
                  <Ionicons name="checkmark-circle" size={18} color={colors.success} />
                  <Text style={[styles.coachTitle, { color: colors.success }]}>Dialed in — save this as your recipe.</Text>
                </View>
              )}
            </Card>
          </Pressable>
        </Animated.View>
      ) : null}

      {/* Primary CTA */}
      <Animated.View entering={FadeInDown.delay(220).springify().damping(16)} style={{ marginTop: spacing.xl }}>
        <Button
          label="Pull a shot"
          icon={<Ionicons name="timer-outline" size={20} color="#26190C" />}
          onPress={() => router.push('/pull')}
        />
        <View style={styles.quickRow}>
          <QuickStat shots={shots.length} bean={bean?.name} />
        </View>
      </Animated.View>

      {/* Pro nudge */}
      {!state.settings.isPro ? (
        <Animated.View entering={FadeInDown.delay(300).springify().damping(16)}>
          <Pressable onPress={() => { tap(); router.push('/paywall'); }}>
            <Card style={{ marginTop: spacing.lg }} glow>
              <View style={styles.proRow}>
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <Text style={styles.proTitle}>Crema Pro</Text>
                    <ProBadge />
                  </View>
                  <Text style={styles.proSub}>Unlimited shots & beans, recipe vault, full coach history and cloud sync.</Text>
                </View>
                <Ionicons name="arrow-forward-circle" size={30} color={colors.crema} />
              </View>
            </Card>
          </Pressable>
        </Animated.View>
      ) : null}
    </Screen>
  );
}

function QuickStat({ shots, bean }: { shots: number; bean?: string }) {
  return (
    <View style={styles.quickStat}>
      <Ionicons name="analytics-outline" size={15} color={colors.textFaint} />
      <Text style={styles.quickTxt}>
        {shots} shot{shots === 1 ? '' : 's'} logged{bean ? ` on this bag` : ''}
      </Text>
    </View>
  );
}

function greetingFor(): string {
  const h = new Date().getHours();
  if (h < 11) return 'Good morning ☕';
  if (h < 17) return 'Good afternoon';
  return 'Good evening';
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: spacing.lg },
  kicker: { color: colors.textDim, fontSize: 14, fontWeight: font.medium },
  title: { color: colors.text, fontSize: 28, fontWeight: font.black, letterSpacing: -0.6, marginTop: 2 },
  gear: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface2, borderWidth: 1, borderColor: colors.border },
  label: { fontSize: 11, fontWeight: font.bold, color: colors.textFaint, letterSpacing: 1 },
  beanRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  beanIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: 'rgba(231,180,119,0.12)', alignItems: 'center', justifyContent: 'center' },
  beanName: { color: colors.text, fontSize: 18, fontWeight: font.bold, marginTop: 3 },
  beanMeta: { color: colors.textDim, fontSize: 13, marginTop: 1 },
  beanTags: { flexDirection: 'row', gap: 8, marginTop: 14 },
  scoreRow: { flexDirection: 'row', alignItems: 'center' },
  verdict: { color: colors.text, fontSize: 16, fontWeight: font.semibold, marginTop: 5, lineHeight: 21 },
  miniStats: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 14, paddingRight: 4 },
  coachBox: { flexDirection: 'row', alignItems: 'center', gap: 11, marginTop: spacing.lg, padding: 13, borderRadius: radius.md, backgroundColor: 'rgba(231,180,119,0.06)', borderWidth: 1, borderColor: 'rgba(231,180,119,0.18)' },
  coachIcon: { width: 30, height: 30, borderRadius: 15, backgroundColor: 'rgba(231,180,119,0.14)', alignItems: 'center', justifyContent: 'center' },
  coachTitle: { color: colors.text, fontSize: 14.5, fontWeight: font.bold },
  coachDetail: { color: colors.textDim, fontSize: 12.5, marginTop: 2, lineHeight: 17 },
  quickRow: { alignItems: 'center', marginTop: 14 },
  quickStat: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  quickTxt: { color: colors.textFaint, fontSize: 13, fontWeight: font.medium },
  proRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  proTitle: { color: colors.text, fontSize: 17, fontWeight: font.black },
  proSub: { color: colors.textDim, fontSize: 13, lineHeight: 18 },
});
