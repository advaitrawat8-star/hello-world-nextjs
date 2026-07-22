import React, { useEffect, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeIn, FadeInDown, FadeOut, SlideInRight } from 'react-native-reanimated';
import { colors, font, gradients, radius, spacing } from '../src/theme';
import { Card } from '../src/components/Card';
import { Button } from '../src/components/Button';
import { Stepper } from '../src/components/Stepper';
import { TasteSelector } from '../src/components/TasteSelector';
import { ScoreRing } from '../src/components/ScoreRing';
import { StatBlock, Tag } from '../src/components/bits';
import { useCurrentBean, useStore } from '../src/lib/store';
import { coach, CoachResult, FLOW_LABEL, TasteBalance } from '../src/lib/coach';
import { heavy, success, tap, warn } from '../src/components/haptics';

type Phase = 'timer' | 'details' | 'result';

export default function Pull() {
  const insets = useSafeAreaInsets();
  const { state, addShot } = useStore();
  const bean = useCurrentBean();
  const s = state.settings;

  const [phase, setPhase] = useState<Phase>('timer');

  // timer
  const [elapsed, setElapsed] = useState(0); // tenths of a second
  const [running, setRunning] = useState(false);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);

  // details
  const [dose, setDose] = useState(s.defaultDose);
  const [yieldOut, setYieldOut] = useState(s.defaultDose * s.defaultTargetRatio);
  const [targetRatio, setTargetRatio] = useState(s.defaultTargetRatio);
  const [grind, setGrind] = useState(3.0);
  const [temp, setTemp] = useState(93);
  const [taste, setTaste] = useState<TasteBalance | undefined>(undefined);

  const [result, setResult] = useState<CoachResult | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearInterval(timer.current);
    };
  }, []);

  const seconds = elapsed / 10;
  const inWindow = seconds >= s.targetTimeLo && seconds <= s.targetTimeHi;
  const overWindow = seconds > s.targetTimeHi;

  const startStop = () => {
    if (!running) {
      heavy();
      setRunning(true);
      const startedAt = Date.now() - elapsed * 100;
      timer.current = setInterval(() => setElapsed(Math.round((Date.now() - startedAt) / 100)), 80);
    } else {
      tap();
      setRunning(false);
      if (timer.current) clearInterval(timer.current);
      setPhase('details');
    }
  };

  const resetTimer = () => {
    tap();
    setRunning(false);
    if (timer.current) clearInterval(timer.current);
    setElapsed(0);
  };

  const computeAndSave = () => {
    const res = coach({
      doseIn: dose,
      yieldOut,
      timeSec: Math.round(seconds) || s.targetTimeLo,
      targetRatio,
      taste,
      targetTime: [s.targetTimeLo, s.targetTimeHi],
    });
    setResult(res);
    if (res.score >= 85) success();
    else warn();
    const shot = addShot({
      beanId: bean?.id,
      doseIn: dose,
      yieldOut,
      timeSec: Math.round(seconds) || s.targetTimeLo,
      targetRatio,
      grind: grind.toFixed(1),
      tempC: temp,
      taste,
    });
    setSavedId(shot.id);
    setPhase('result');
  };

  const timeColor = overWindow ? colors.danger : inWindow ? colors.success : colors.crema;

  return (
    <View style={[styles.root, { paddingTop: insets.top + 6 }]}>
      <LinearGradient colors={gradients.screen} style={StyleSheet.absoluteFill} />

      {/* header */}
      <View style={styles.head}>
        <Pressable onPress={() => router.back()} hitSlop={10} style={styles.closeBtn}>
          <Ionicons name="close" size={22} color={colors.textDim} />
        </Pressable>
        <Text style={styles.headTitle}>{phase === 'result' ? 'Shot logged' : 'Pull a shot'}</Text>
        <View style={{ width: 36 }} />
      </View>

      {bean ? (
        <Text style={styles.beanLine}>
          <Ionicons name="cafe" size={12} color={colors.crema} /> {bean.name}
        </Text>
      ) : null}

      {phase === 'timer' && (
        <Animated.View entering={FadeIn} style={styles.timerWrap}>
          <Text style={styles.windowHint}>
            Target window {s.targetTimeLo}–{s.targetTimeHi}s · start the pump and the timer together
          </Text>
          <View style={styles.dialBox}>
            <View style={[styles.dialRing, { borderColor: timeColor + '33' }]} />
            <View style={[styles.dialRing, styles.dialRingInner, { borderColor: timeColor }]} />
            <Text style={[styles.timeBig, { color: timeColor }]}>{seconds.toFixed(1)}</Text>
            <Text style={styles.timeUnit}>SECONDS</Text>
            {seconds > 0 ? (
              <View style={styles.flowTag}>
                <Tag
                  label={inWindow ? 'In the window' : overWindow ? 'Past window' : 'Building…'}
                  tone={inWindow ? 'good' : overWindow ? 'bad' : 'gold'}
                />
              </View>
            ) : null}
          </View>

          <Pressable onPress={startStop} style={{ width: '100%' }}>
            <LinearGradient
              colors={running ? (['#E2785C', '#B5432B'] as const) : gradients.crema}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.bigBtn}
            >
              <Ionicons name={running ? 'stop' : 'play'} size={24} color="#26190C" />
              <Text style={styles.bigBtnTxt}>{running ? 'Stop & log' : elapsed > 0 ? 'Resume' : 'Start extraction'}</Text>
            </LinearGradient>
          </Pressable>
          <View style={styles.timerActions}>
            {elapsed > 0 && !running ? (
              <Pressable onPress={resetTimer} style={styles.textBtn}>
                <Text style={styles.textBtnTxt}>Reset</Text>
              </Pressable>
            ) : null}
            <Pressable onPress={() => setPhase('details')} style={styles.textBtn}>
              <Text style={styles.textBtnTxt}>Skip timer →</Text>
            </Pressable>
          </View>
        </Animated.View>
      )}

      {phase === 'details' && (
        <Animated.View entering={SlideInRight.springify().damping(18)} exiting={FadeOut} style={{ flex: 1 }}>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
            <Card style={{ marginTop: spacing.lg }}>
              <View style={styles.timePill}>
                <Ionicons name="time-outline" size={16} color={colors.crema} />
                <Text style={styles.timePillTxt}>{Math.round(seconds)}s extraction</Text>
                <Pressable onPress={() => setPhase('timer')} hitSlop={8}>
                  <Text style={styles.editTime}>edit</Text>
                </Pressable>
              </View>
              <View style={styles.stepRow}>
                <Stepper label="Dose in" value={dose} onChange={setDose} step={0.1} min={5} max={30} suffix="g" />
                <View style={{ width: 12 }} />
                <Stepper label="Yield out" value={yieldOut} onChange={setYieldOut} step={0.5} min={10} max={80} suffix="g" />
              </View>
              <View style={[styles.stepRow, { marginTop: spacing.lg }]}>
                <Stepper label="Grind" value={grind} onChange={setGrind} step={0.1} min={0} max={60} />
                <View style={{ width: 12 }} />
                <Stepper label="Temp" value={temp} onChange={setTemp} step={1} min={80} max={100} suffix="°C" precision={0} />
              </View>
              <View style={styles.ratioLine}>
                <Text style={styles.ratioTxt}>
                  Ratio <Text style={{ color: colors.crema, fontWeight: font.bold }}>1:{(yieldOut / dose).toFixed(1)}</Text>
                </Text>
                <Text style={styles.ratioTarget}>target 1:{targetRatio.toFixed(1)}</Text>
              </View>
            </Card>

            <Card style={{ marginTop: spacing.lg }}>
              <Text style={styles.sectionLabel}>HOW DID IT TASTE?</Text>
              <Text style={styles.sectionSub}>Optional — but it makes the coach much smarter.</Text>
              <View style={{ marginTop: 14 }}>
                <TasteSelector value={taste} onChange={setTaste} />
              </View>
            </Card>

            <View style={{ marginTop: spacing.xl }}>
              <Button label="Get my coaching" icon={<Ionicons name="sparkles" size={18} color="#26190C" />} onPress={computeAndSave} />
            </View>
          </ScrollView>
        </Animated.View>
      )}

      {phase === 'result' && result && (
        <ResultView result={result} onDone={() => router.back()} onDetail={() => savedId && router.replace(`/shot/${savedId}`)} ratioTime={Math.round(seconds)} />
      )}
    </View>
  );
}

function ResultView({ result, onDone, onDetail, ratioTime }: { result: CoachResult; onDone: () => void; onDetail: () => void; ratioTime: number }) {
  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
      <Animated.View entering={FadeIn.duration(500)} style={{ alignItems: 'center', marginTop: spacing.lg }}>
        <ScoreRing score={result.score} size={150} />
        <Text style={styles.verdict}>{result.verdict}</Text>
        <View style={styles.resultStats}>
          <StatBlock value={result.ratioLabel} label="ratio" />
          <View style={styles.vsep} />
          <StatBlock value={`${ratioTime}`} unit="s" label="time" />
          <View style={styles.vsep} />
          <StatBlock value={FLOW_LABEL[result.flow]} label="flow" />
        </View>
      </Animated.View>

      <Text style={[styles.sectionLabel, { marginTop: spacing.xl, marginBottom: 4 }]}>YOUR NEXT MOVES</Text>
      {result.adjustments.map((a, i) => (
        <Animated.View key={a.key} entering={FadeInDown.delay(150 + i * 90).springify().damping(16)}>
          <Card style={{ marginTop: 10 }}>
            <View style={styles.adjRow}>
              <View style={[styles.adjNum, i === 0 && { backgroundColor: 'rgba(231,180,119,0.16)' }]}>
                <Text style={[styles.adjNumTxt, i === 0 && { color: colors.crema }]}>{i + 1}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                  <Text style={styles.adjTitle}>{a.title}</Text>
                  <Tag label={a.magnitude} tone={i === 0 ? 'gold' : 'neutral'} />
                </View>
                <Text style={styles.adjDetail}>{a.detail}</Text>
              </View>
            </View>
          </Card>
        </Animated.View>
      ))}

      <View style={{ marginTop: spacing.xl, gap: 12 }}>
        <Button label="View full shot" variant="secondary" onPress={onDetail} />
        <Button label="Done" onPress={onDone} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, paddingHorizontal: spacing.lg },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 },
  closeBtn: { width: 36, height: 36, borderRadius: 18, backgroundColor: colors.surface2, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border },
  headTitle: { color: colors.text, fontSize: 17, fontWeight: font.bold },
  beanLine: { color: colors.textDim, fontSize: 13, textAlign: 'center', marginTop: 2, fontWeight: font.medium },
  timerWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.xl },
  windowHint: { color: colors.textFaint, fontSize: 13, textAlign: 'center', paddingHorizontal: 30, lineHeight: 18 },
  dialBox: { width: 250, height: 250, alignItems: 'center', justifyContent: 'center' },
  dialRing: { position: 'absolute', width: 250, height: 250, borderRadius: 125, borderWidth: 2 },
  dialRingInner: { width: 215, height: 215, borderRadius: 108, borderWidth: 6, opacity: 0.85 },
  timeBig: { fontSize: 76, fontWeight: font.black, letterSpacing: -3, fontVariant: ['tabular-nums'] },
  timeUnit: { color: colors.textFaint, fontSize: 12, fontWeight: font.bold, letterSpacing: 3, marginTop: -8 },
  flowTag: { position: 'absolute', bottom: 34 },
  bigBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, paddingVertical: 18, borderRadius: radius.pill },
  bigBtnTxt: { color: '#26190C', fontSize: 17, fontWeight: font.bold },
  timerActions: { flexDirection: 'row', gap: 24, marginTop: -8 },
  textBtn: { padding: 8 },
  textBtnTxt: { color: colors.textDim, fontSize: 14, fontWeight: font.semibold },
  timePill: { flexDirection: 'row', alignItems: 'center', gap: 7, alignSelf: 'flex-start', backgroundColor: 'rgba(231,180,119,0.1)', paddingHorizontal: 12, paddingVertical: 7, borderRadius: radius.pill, marginBottom: spacing.lg },
  timePillTxt: { color: colors.crema, fontSize: 13, fontWeight: font.bold },
  editTime: { color: colors.textFaint, fontSize: 12, textDecorationLine: 'underline', marginLeft: 2 },
  stepRow: { flexDirection: 'row' },
  ratioLine: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.lg, paddingTop: spacing.md, borderTopWidth: 1, borderTopColor: colors.border },
  ratioTxt: { color: colors.text, fontSize: 15, fontWeight: font.medium },
  ratioTarget: { color: colors.textFaint, fontSize: 13 },
  sectionLabel: { color: colors.textDim, fontSize: 12, fontWeight: font.bold, letterSpacing: 1 },
  sectionSub: { color: colors.textFaint, fontSize: 13, marginTop: 4 },
  verdict: { color: colors.text, fontSize: 18, fontWeight: font.bold, textAlign: 'center', marginTop: spacing.lg, paddingHorizontal: 20, lineHeight: 24 },
  resultStats: { flexDirection: 'row', alignItems: 'center', gap: 18, marginTop: spacing.lg },
  vsep: { width: 1, height: 28, backgroundColor: colors.border },
  adjRow: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  adjNum: { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.surface3, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  adjNumTxt: { color: colors.textDim, fontWeight: font.bold, fontSize: 14 },
  adjTitle: { color: colors.text, fontSize: 15.5, fontWeight: font.bold },
  adjDetail: { color: colors.textDim, fontSize: 13.5, lineHeight: 19, marginTop: 4 },
});
