import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, font, gradients, radius, spacing } from '../src/theme';
import { Button } from '../src/components/Button';
import { useStore } from '../src/lib/store';
import { RoastLevel } from '../src/lib/types';
import { select, success, warn } from '../src/components/haptics';

const ROASTS: { key: RoastLevel; label: string }[] = [
  { key: 'light', label: 'Light' },
  { key: 'medium-light', label: 'Med-light' },
  { key: 'medium', label: 'Medium' },
  { key: 'medium-dark', label: 'Med-dark' },
  { key: 'dark', label: 'Dark' },
];

function Field({ label, value, onChangeText, placeholder, multiline }: any) {
  return (
    <View style={{ marginBottom: spacing.lg }}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textFaint}
        style={[styles.input, multiline && { height: 84, textAlignVertical: 'top' }]}
        multiline={multiline}
      />
    </View>
  );
}

export default function BeanForm() {
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { state, addBean, updateBean, archiveBean, setCurrentBean } = useStore();
  const existing = state.beans.find((b) => b.id === id);

  const [name, setName] = useState(existing?.name ?? '');
  const [roaster, setRoaster] = useState(existing?.roaster ?? '');
  const [origin, setOrigin] = useState(existing?.origin ?? '');
  const [process, setProcess] = useState(existing?.process ?? '');
  const [notes, setNotes] = useState(existing?.notes ?? '');
  const [roast, setRoast] = useState<RoastLevel>(existing?.roastLevel ?? 'medium');
  const [daysAgo, setDaysAgo] = useState(() => {
    if (!existing?.roastDate) return 7;
    return Math.max(0, Math.floor((Date.now() - new Date(existing.roastDate).getTime()) / 86400000));
  });

  const valid = name.trim().length > 0 && roaster.trim().length > 0;

  const save = () => {
    if (!valid) {
      warn();
      return;
    }
    const roastDate = new Date(Date.now() - daysAgo * 86400000).toISOString();
    const payload = { name: name.trim(), roaster: roaster.trim(), origin: origin.trim(), process: process.trim(), notes: notes.trim(), roastLevel: roast, roastDate };
    success();
    if (existing) {
      updateBean(existing.id, payload);
    } else {
      const b = addBean(payload);
      setCurrentBean(b.id);
    }
    router.back();
  };

  const remove = () => {
    if (!existing) return;
    warn();
    archiveBean(existing.id);
    router.back();
  };

  return (
    <View style={styles.root}>
      <LinearGradient colors={gradients.screen} style={StyleSheet.absoluteFill} />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <View style={[styles.head, { paddingTop: insets.top + 6 }]}>
          <Pressable onPress={() => router.back()} hitSlop={10} style={styles.iconBtn}>
            <Ionicons name="close" size={22} color={colors.textDim} />
          </Pressable>
          <Text style={styles.headTitle}>{existing ? 'Edit bean' : 'Add a bag'}</Text>
          <View style={{ width: 38 }} />
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: spacing.lg, paddingBottom: insets.bottom + 40 }} keyboardShouldPersistTaps="handled">
          <Field label="NAME" value={name} onChangeText={setName} placeholder="e.g. Ethiopia Guji" />
          <Field label="ROASTER" value={roaster} onChangeText={setRoaster} placeholder="e.g. Ember & Oak" />
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <View style={{ flex: 1 }}>
              <Field label="ORIGIN" value={origin} onChangeText={setOrigin} placeholder="Country" />
            </View>
            <View style={{ flex: 1 }}>
              <Field label="PROCESS" value={process} onChangeText={setProcess} placeholder="Washed…" />
            </View>
          </View>

          <Text style={styles.fieldLabel}>ROAST LEVEL</Text>
          <View style={styles.roastRow}>
            {ROASTS.map((r) => (
              <Pressable key={r.key} onPress={() => { select(); setRoast(r.key); }} style={[styles.roastChip, roast === r.key && styles.roastChipActive]}>
                <Text style={[styles.roastTxt, roast === r.key && { color: colors.crema }]}>{r.label}</Text>
              </Pressable>
            ))}
          </View>

          <View style={{ marginTop: spacing.xl }}>
            <Text style={styles.fieldLabel}>ROASTED {daysAgo === 0 ? 'TODAY' : `${daysAgo} DAY${daysAgo === 1 ? '' : 'S'} AGO`}</Text>
            <View style={styles.dateRow}>
              <Pressable onPress={() => { select(); setDaysAgo(Math.max(0, daysAgo - 1)); }} style={styles.dateBtn}>
                <Ionicons name="remove" size={20} color={colors.crema} />
              </Pressable>
              <View style={styles.dateTrack}>
                <View style={[styles.dateFill, { width: `${Math.min(100, (daysAgo / 30) * 100)}%` }]} />
                <Text style={styles.dateTxt}>{daysAgo}d off roast</Text>
              </View>
              <Pressable onPress={() => { select(); setDaysAgo(Math.min(60, daysAgo + 1)); }} style={styles.dateBtn}>
                <Ionicons name="add" size={20} color={colors.crema} />
              </Pressable>
            </View>
          </View>

          <View style={{ marginTop: spacing.xl }}>
            <Field label="TASTING NOTES" value={notes} onChangeText={setNotes} placeholder="Stone fruit, cocoa, floral…" multiline />
          </View>

          <Button label={existing ? 'Save changes' : 'Add to shelf'} onPress={save} disabled={!valid} />
          {existing ? (
            <Pressable onPress={remove} style={styles.removeBtn}>
              <Text style={styles.removeTxt}>Remove from shelf</Text>
            </Pressable>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.lg, paddingBottom: 8 },
  iconBtn: { width: 38, height: 38, borderRadius: 19, backgroundColor: colors.surface2, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border },
  headTitle: { color: colors.text, fontSize: 16, fontWeight: font.bold },
  fieldLabel: { color: colors.textDim, fontSize: 11.5, fontWeight: font.bold, letterSpacing: 0.8, marginBottom: 8 },
  input: { backgroundColor: colors.surface2, borderRadius: radius.md, borderWidth: 1, borderColor: colors.border, color: colors.text, fontSize: 16, paddingHorizontal: 14, paddingVertical: 13 },
  roastRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  roastChip: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: radius.pill, backgroundColor: colors.surface2, borderWidth: 1, borderColor: colors.border },
  roastChipActive: { borderColor: 'rgba(231,180,119,0.5)', backgroundColor: 'rgba(231,180,119,0.1)' },
  roastTxt: { color: colors.textDim, fontSize: 13.5, fontWeight: font.semibold },
  dateRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  dateBtn: { width: 44, height: 44, borderRadius: radius.md, backgroundColor: colors.surface3, alignItems: 'center', justifyContent: 'center' },
  dateTrack: { flex: 1, height: 44, borderRadius: radius.md, backgroundColor: colors.surface2, borderWidth: 1, borderColor: colors.border, justifyContent: 'center', overflow: 'hidden' },
  dateFill: { position: 'absolute', left: 0, top: 0, bottom: 0, backgroundColor: 'rgba(231,180,119,0.14)' },
  dateTxt: { color: colors.text, fontSize: 14, fontWeight: font.semibold, textAlign: 'center', fontVariant: ['tabular-nums'] },
  removeBtn: { alignItems: 'center', paddingVertical: 16, marginTop: 8 },
  removeTxt: { color: colors.danger, fontSize: 14.5, fontWeight: font.semibold },
});
