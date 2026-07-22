import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import Animated, { FadeInDown, FadeIn } from 'react-native-reanimated';
import { Screen } from '../../src/components/Screen';
import { Card } from '../../src/components/Card';
import { Tag } from '../../src/components/bits';
import { colors, font, radius, spacing } from '../../src/theme';
import { useBeans, useStore } from '../../src/lib/store';
import { restStatus } from '../../src/lib/format';
import { FREE_BEAN_LIMIT } from '../../src/lib/types';
import { tap, success } from '../../src/components/haptics';

export default function Beans() {
  const { state, setCurrentBean } = useStore();
  const beans = useBeans();
  const isPro = state.settings.isPro;

  const addBean = () => {
    tap();
    if (!isPro && beans.length >= FREE_BEAN_LIMIT) {
      router.push('/paywall');
      return;
    }
    router.push('/bean');
  };

  return (
    <Screen>
      <Animated.View entering={FadeIn} style={styles.header}>
        <View>
          <Text style={styles.kicker}>YOUR SHELF</Text>
          <Text style={styles.title}>Beans</Text>
        </View>
        <Pressable onPress={addBean} style={styles.addBtn}>
          <Ionicons name="add" size={24} color="#26190C" />
        </Pressable>
      </Animated.View>

      {beans.length === 0 ? (
        <Empty onAdd={addBean} />
      ) : (
        beans.map((b, i) => {
          const rest = restStatus(b.roastDate);
          const shots = state.shots.filter((s) => s.beanId === b.id);
          const active = state.currentBeanId === b.id;
          return (
            <Animated.View key={b.id} entering={FadeInDown.delay(i * 70).springify().damping(16)}>
              <Pressable
                onPress={() => {
                  success();
                  setCurrentBean(b.id);
                }}
                onLongPress={() => router.push(`/bean?id=${b.id}`)}
              >
                <Card style={{ marginBottom: spacing.md, ...(active ? styles.activeCard : {}) }}>
                  <View style={styles.row}>
                    <View style={[styles.swatch, active && { backgroundColor: colors.crema }]}>
                      <Ionicons name="cafe" size={20} color={active ? '#26190C' : colors.crema} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                        <Text style={styles.name} numberOfLines={1}>
                          {b.name}
                        </Text>
                        {active ? <Tag label="Brewing" tone="gold" /> : null}
                      </View>
                      <Text style={styles.meta} numberOfLines={1}>
                        {b.roaster}
                        {b.origin ? ` · ${b.origin}` : ''}
                        {b.process ? ` · ${b.process}` : ''}
                      </Text>
                      <View style={styles.tagRow}>
                        <Tag label={rest.label} tone={rest.tone === 'peak' ? 'good' : rest.tone === 'fading' ? 'warn' : rest.tone === 'rest' ? 'gold' : 'neutral'} />
                        <Tag label={`${shots.length} shot${shots.length === 1 ? '' : 's'}`} />
                      </View>
                    </View>
                    <Pressable hitSlop={10} onPress={() => { tap(); router.push(`/bean?id=${b.id}`); }}>
                      <Ionicons name="ellipsis-horizontal" size={20} color={colors.textFaint} />
                    </Pressable>
                  </View>
                  {b.notes ? <Text style={styles.notes} numberOfLines={2}>“{b.notes}”</Text> : null}
                </Card>
              </Pressable>
            </Animated.View>
          );
        })
      )}

      {!isPro && beans.length >= FREE_BEAN_LIMIT ? (
        <Pressable onPress={() => { tap(); router.push('/paywall'); }}>
          <Card style={{ marginTop: spacing.sm, borderColor: 'rgba(231,180,119,0.3)' }}>
            <View style={styles.lockRow}>
              <Ionicons name="lock-closed" size={18} color={colors.crema} />
              <Text style={styles.lockTxt}>Free plan holds {FREE_BEAN_LIMIT} bags. Go Pro for an unlimited shelf.</Text>
            </View>
          </Card>
        </Pressable>
      ) : null}

      <Text style={styles.hint}>Tap a bag to brew it · long-press to edit</Text>
    </Screen>
  );
}

function Empty({ onAdd }: { onAdd: () => void }) {
  return (
    <Card style={{ marginTop: spacing.xl, alignItems: 'center', paddingVertical: 40 }}>
      <View style={styles.emptyIcon}>
        <Ionicons name="cafe-outline" size={32} color={colors.crema} />
      </View>
      <Text style={styles.emptyTitle}>Your shelf is empty</Text>
      <Text style={styles.emptySub}>Add a bag of beans to start tracking rest days and dialing in.</Text>
      <Pressable onPress={onAdd} style={styles.emptyBtn}>
        <Text style={styles.emptyBtnTxt}>Add your first bag</Text>
      </Pressable>
    </Card>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: spacing.lg },
  kicker: { color: colors.textFaint, fontSize: 12, fontWeight: font.bold, letterSpacing: 1 },
  title: { color: colors.text, fontSize: 28, fontWeight: font.black, letterSpacing: -0.6, marginTop: 3 },
  addBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.crema, alignItems: 'center', justifyContent: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  activeCard: { borderColor: 'rgba(231,180,119,0.4)' },
  swatch: { width: 46, height: 46, borderRadius: 14, backgroundColor: 'rgba(231,180,119,0.12)', alignItems: 'center', justifyContent: 'center' },
  name: { color: colors.text, fontSize: 17, fontWeight: font.bold, flexShrink: 1 },
  meta: { color: colors.textDim, fontSize: 13, marginTop: 2 },
  tagRow: { flexDirection: 'row', gap: 8, marginTop: 9 },
  notes: { color: colors.textDim, fontSize: 13.5, fontStyle: 'italic', marginTop: 12, lineHeight: 19 },
  lockRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  lockTxt: { color: colors.text, fontSize: 13.5, fontWeight: font.medium, flex: 1, lineHeight: 18 },
  hint: { color: colors.textFaint, fontSize: 12.5, textAlign: 'center', marginTop: spacing.md },
  emptyIcon: { width: 64, height: 64, borderRadius: 20, backgroundColor: 'rgba(231,180,119,0.1)', alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { color: colors.text, fontSize: 18, fontWeight: font.bold, marginTop: spacing.lg },
  emptySub: { color: colors.textDim, fontSize: 14, textAlign: 'center', marginTop: 6, lineHeight: 20, paddingHorizontal: 16 },
  emptyBtn: { marginTop: spacing.lg, backgroundColor: colors.surface3, paddingHorizontal: 22, paddingVertical: 12, borderRadius: radius.pill, borderWidth: 1, borderColor: colors.borderStrong },
  emptyBtnTxt: { color: colors.crema, fontWeight: font.bold, fontSize: 14.5 },
});
