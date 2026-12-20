import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ExerciseAnimation } from '@/components/exercise-animation';
import { ThemedText } from '@/components/themed-text';
import { Button, Card, EmptyState, ProgressBar, Screen, Stepper } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { formatTarget, getExercise } from '@/data/exercises';
import type { SessionExercise } from '@/data/types';
import { useTheme } from '@/hooks/use-theme';
import { adjustedRest } from '@/data/profiles';
import { confirm } from '@/lib/confirm';
import { canSpeakCzech, keepScreenOn, playSignal, say, unlockAudio } from '@/lib/sound';
import { newId, useAppStore } from '@/store/app-store';

type Timer = { kind: 'rest' | 'hold'; endsAt: number; total: number; label: string } | null;

const MODE_LABEL = { voice: 'Hlas', beep: 'Pípání', off: 'Ticho' } as const;

function buzz() {
  if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
}

export default function WorkoutScreen() {
  const { planId } = useLocalSearchParams<{ planId: string }>();
  const theme = useTheme();
  const { getPlan, addSession, profile, soundOn, setSoundOn, voiceOn, setVoiceOn } = useAppStore();
  // hlas → pípání → ticho
  const mode: 'voice' | 'beep' | 'off' = !soundOn ? 'off' : voiceOn && canSpeakCzech() ? 'voice' : 'beep';
  const cycleMode = () => {
    unlockAudio();
    if (mode === 'voice') setVoiceOn(false);
    else if (mode === 'beep') setSoundOn(false);
    else {
      setSoundOn(true);
      setVoiceOn(true);
    }
  };
  const plan = getPlan(planId);

  const [startedAt] = useState(() => Date.now());
  const [exercises, setExercises] = useState<SessionExercise[]>(
    () =>
      plan?.items.map((i) => ({
        exerciseId: i.exerciseId,
        targetValue: i.value,
        sets: Array.from({ length: i.sets }, () => ({ value: i.value, done: false })),
      })) ?? [],
  );
  const [timer, setTimer] = useState<Timer>(null);
  const [demo, setDemo] = useState<number | null>(null);
  const insets = useSafeAreaInsets();
  const [now, setNow] = useState(() => Date.now());

  // během tréninku nenechat zhasnout obrazovku (telefon může ležet opodál)
  useEffect(() => keepScreenOn(), []);

  const lastSecond = useRef<number | null>(null);
  useEffect(() => {
    if (!timer) return;
    lastSecond.current = null;
    // hlas má malé zpoždění – čísla říkáme o chlup dřív, ať sedí na vteřinu
    const lead = mode === 'voice' ? 300 : 0;
    const t = setInterval(() => {
      const n = Date.now();
      setNow(n);
      if (n >= timer.endsAt) {
        buzz();
        if (mode !== 'off') playSignal('end');
        // zazní i po zavření časovače (záměrně se neruší)
        if (mode === 'voice') setTimeout(() => say(timer.kind === 'rest' ? 'Konec pauzy' : 'Hotovo'), 450);
        setTimer(null);
        return;
      }
      const left = Math.ceil((timer.endsAt - n - lead) / 1000);
      if (left !== lastSecond.current && lastSecond.current !== null) {
        if (left >= 1 && left <= 3) {
          if (mode === 'voice') say(['', 'jedna', 'dva', 'tři'][left]);
          else if (mode === 'beep') playSignal('tick');
        } else if (left === 10 && timer.total >= 20 && mode === 'voice') {
          say('Ještě deset sekund');
        }
      }
      lastSecond.current = left;
    }, 100);
    return () => clearInterval(t);
  }, [timer, mode]);

  if (!plan) return <EmptyState icon="alert-circle" title="Plán nenalezen" />;

  const totalSets = exercises.reduce((n, e) => n + e.sets.length, 0);
  const doneSets = exercises.reduce((n, e) => n + e.sets.filter((s) => s.done).length, 0);

  const setValue = (ei: number, si: number, value: number) =>
    setExercises((list) =>
      list.map((e, i) =>
        i !== ei ? e : { ...e, sets: e.sets.map((s, j) => (j === si ? { ...s, value } : s)) },
      ),
    );

  const toggle = (ei: number, si: number) => {
    const wasDone = exercises[ei].sets[si].done;
    setExercises((list) =>
      list.map((e, i) =>
        i !== ei ? e : { ...e, sets: e.sets.map((s, j) => (j === si ? { ...s, done: !s.done } : s)) },
      ),
    );
    const rest = adjustedRest(profile, plan.items[ei]?.restSec ?? 0);
    if (!wasDone && rest > 0) {
      unlockAudio();
      setNow(Date.now());
      setTimer({ kind: 'rest', endsAt: Date.now() + rest * 1000, total: rest, label: 'Pauza' });
    }
  };

  const startHold = (ei: number, si: number) => {
    const ex = getExercise(exercises[ei].exerciseId);
    const sec = exercises[ei].sets[si].value;
    unlockAudio();
    if (mode === 'voice') say('Začni');
    else if (mode === 'beep') playSignal('start');
    setNow(Date.now());
    setTimer({ kind: 'hold', endsAt: Date.now() + sec * 1000, total: sec, label: ex?.name ?? 'Výdrž' });
  };

  const finish = () => {
    const done = exercises.filter((e) => e.sets.some((s) => s.done));
    if (done.length > 0) {
      addSession({
        id: newId('session'),
        planId: plan.id,
        planName: plan.name,
        startedAt,
        finishedAt: Date.now(),
        exercises: done,
      });
    }
    router.back();
  };

  const remaining = timer ? Math.max(0, Math.ceil((timer.endsAt - now) / 1000)) : 0;

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <Stack.Screen
        options={{
          title: plan.name,
          headerLeft: () => (
            <Pressable
              hitSlop={10}
              onPress={() =>
                doneSets === 0
                  ? router.back()
                  : confirm('Zahodit trénink?', 'Zapsané série nebudou uloženy.', () => router.back(), 'Zahodit')
              }>
              <ThemedText type="small" themeColor="danger">
                Zrušit
              </ThemedText>
            </Pressable>
          ),
        }}
      />
      <Screen>
        <ProgressBar value={totalSets ? doneSets / totalSets : 0} />
        <ThemedText type="small" themeColor="textSecondary">
          Hotovo {doneSets} z {totalSets} sérií. Uprav počet, pokud se lišil od plánu, a odškrtni sérii.
        </ThemedText>

        {profile.warmup.length > 0 && doneSets === 0 && (
          <Card>
            <ThemedText type="smallBold">🔥 Nejdřív rozcvička (5–10 min)</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {profile.warmup.map((id) => getExercise(id)?.name).join(' · ')}, k tomu pár minut chůze na místě
              nebo kroužení rameny. Cvič bez bolesti v kloubech.
            </ThemedText>
          </Card>
        )}

        {exercises.map((e, ei) => {
          const ex = getExercise(e.exerciseId);
          const isTime = ex?.measure === 'time';
          return (
            <Card key={e.exerciseId + ei}>
              <View style={styles.exHead}>
                <Pressable
                  style={{ flex: 1 }}
                  onPress={() => router.push({ pathname: '/exercise/[id]', params: { id: e.exerciseId } })}>
                  <ThemedText type="smallBold">{ex?.name}</ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    Plán: {formatTarget(ex, e.sets.length, e.targetValue)}
                    {ex?.cues[0] ? ` · ${ex.cues[0]}` : ''}
                  </ThemedText>
                </Pressable>
                <Pressable
                  hitSlop={8}
                  onPress={() => setDemo((d) => (d === ei ? null : ei))}
                  accessibilityLabel="Ukázka cviku"
                  style={[styles.demoBtn, { backgroundColor: demo === ei ? theme.accent : theme.backgroundSelected }]}>
                  <Ionicons name="body" size={18} color={demo === ei ? theme.accentText : theme.text} />
                </Pressable>
              </View>
              {demo === ei && <ExerciseAnimation exerciseId={e.exerciseId} height={170} />}
              {e.sets.map((s, si) => (
                <View key={si} style={styles.setRow}>
                  <ThemedText type="small" themeColor="textSecondary" style={styles.setNo}>
                    {si + 1}.
                  </ThemedText>
                  <Stepper
                    value={s.value}
                    min={0}
                    step={isTime ? 5 : 1}
                    suffix={isTime ? ' s' : ''}
                    onChange={(v) => setValue(ei, si, v)}
                  />
                  <View style={{ flex: 1 }} />
                  {isTime && !s.done && (
                    <Pressable hitSlop={6} onPress={() => startHold(ei, si)} accessibilityLabel="Spustit výdrž">
                      <Ionicons name="timer-outline" size={26} color={theme.accent} />
                    </Pressable>
                  )}
                  <Pressable
                    hitSlop={6}
                    onPress={() => toggle(ei, si)}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: s.done }}>
                    <Ionicons
                      name={s.done ? 'checkmark-circle' : 'ellipse-outline'}
                      size={30}
                      color={s.done ? theme.success : theme.textSecondary}
                    />
                  </Pressable>
                </View>
              ))}
            </Card>
          );
        })}

        <Button title="Dokončit trénink" icon="flag" onPress={finish} disabled={doneSets === 0} />
        <View style={{ height: timer ? 90 : 0 }} />
      </Screen>

      {timer && (
        <View
          style={[
            styles.timer,
            { backgroundColor: theme.backgroundSelected, borderColor: theme.border, bottom: Spacing.four + insets.bottom },
          ]}>
          <View style={{ flex: 1, gap: Spacing.one }}>
            <View style={styles.timerHead}>
              <ThemedText type="small" themeColor="textSecondary" style={{ flex: 1 }} numberOfLines={1}>
                {timer.kind === 'rest' ? 'Pauza' : `Výdrž – ${timer.label}`}
              </ThemedText>
              <Pressable
                hitSlop={8}
                onPress={cycleMode}
                accessibilityLabel={`Zvuk odpočtu: ${MODE_LABEL[mode]}. Klepnutím změníš.`}
                style={[styles.modeChip, { backgroundColor: theme.backgroundElement }]}>
                <Ionicons
                  name={mode === 'voice' ? 'chatbubble-ellipses' : mode === 'beep' ? 'volume-medium' : 'volume-mute'}
                  size={15}
                  color={mode === 'off' ? theme.textSecondary : theme.accent}
                />
                <ThemedText type="small" themeColor={mode === 'off' ? 'textSecondary' : 'text'}>
                  {MODE_LABEL[mode]}
                </ThemedText>
              </Pressable>
            </View>
            <ThemedText type="subtitle" style={styles.timerText}>
              {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, '0')}
            </ThemedText>
            <ProgressBar value={1 - remaining / timer.total} />
          </View>
          <View style={{ gap: Spacing.two }}>
            <Pressable
              onPress={() => setTimer({ ...timer, endsAt: timer.endsAt + 15000, total: timer.total + 15 })}
              style={[styles.timerBtn, { backgroundColor: theme.backgroundElement }]}>
              <ThemedText type="smallBold">+15 s</ThemedText>
            </Pressable>
            <Pressable onPress={() => setTimer(null)} style={[styles.timerBtn, { backgroundColor: theme.accent }]}>
              <ThemedText type="smallBold" style={{ color: theme.accentText }}>
                Přeskočit
              </ThemedText>
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  setRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three, paddingVertical: 2 },
  setNo: { width: 20 },
  exHead: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.two },
  demoBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  timer: {
    position: 'absolute',
    left: Spacing.three,
    right: Spacing.three,
    bottom: Spacing.four,
    borderRadius: Radius.lg,
    borderWidth: 1,
    padding: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
  },
  timerText: { fontVariant: ['tabular-nums'] },
  timerHead: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  modeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 12,
  },
  timerBtn: { paddingVertical: 8, paddingHorizontal: 12, borderRadius: Radius.md, alignItems: 'center' },
});
