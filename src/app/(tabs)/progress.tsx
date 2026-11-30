import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { BarChart } from '@/components/bar-chart';
import { ThemedText } from '@/components/themed-text';
import { Card, EmptyState, SectionTitle, Screen } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { formatValue, getExercise } from '@/data/exercises';
import { useTheme } from '@/hooks/use-theme';
import { confirm } from '@/lib/confirm';
import {
  completedSets,
  dailyCounts,
  formatDate,
  formatDuration,
  personalBests,
  totalReps,
} from '@/lib/stats';
import { useAppStore } from '@/store/app-store';

export default function ProgressScreen() {
  const theme = useTheme();
  const { sessions, deleteSession } = useAppStore();

  if (sessions.length === 0) {
    return (
      <Screen>
        <EmptyState
          icon="stats-chart"
          title="Zatím žádné tréninky"
          text="Dokonči první trénink a tady uvidíš svůj pokrok, rekordy a historii."
        />
      </Screen>
    );
  }

  // posledních 8 týdnů
  const days = dailyCounts(sessions, 56);
  const weeks = Array.from({ length: 8 }, (_, i) => {
    const chunk = days.slice(i * 7, i * 7 + 7);
    const d = new Date(chunk[0].ts);
    return { label: `${d.getDate()}.${d.getMonth() + 1}.`, value: chunk.reduce((n, x) => n + x.count, 0) };
  });

  const bests = [...personalBests(sessions).entries()]
    .map(([id, b]) => ({ exercise: getExercise(id), ...b }))
    .filter((b) => b.exercise)
    .sort((a, b) => (b.exercise!.difficulty - a.exercise!.difficulty) || b.value - a.value);

  return (
    <Screen>
      <SectionTitle>Tréninky za týden</SectionTitle>
      <Card>
        <BarChart data={weeks} />
      </Card>

      <SectionTitle>Osobní rekordy (nejlepší série)</SectionTitle>
      <Card style={{ gap: 0 }}>
        {bests.map((b, i) => (
          <Pressable
            key={b.exercise!.id}
            onPress={() => router.push({ pathname: '/exercise/[id]', params: { id: b.exercise!.id } })}
            style={[styles.bestRow, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderColor: theme.border }]}>
            <ThemedText type="small" style={{ flex: 1 }}>
              {b.exercise!.name}
            </ThemedText>
            <ThemedText type="smallBold">{formatValue(b.exercise, b.value)}</ThemedText>
          </Pressable>
        ))}
      </Card>

      <SectionTitle>Historie</SectionTitle>
      {sessions.map((s) => (
        <Card key={s.id}>
          <View style={styles.historyHead}>
            <View style={{ flex: 1 }}>
              <ThemedText type="smallBold">{s.planName}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {formatDate(s.startedAt)} · {formatDuration(s.finishedAt - s.startedAt)} · {completedSets(s)}{' '}
                sérií · {totalReps(s)} opak./s
              </ThemedText>
            </View>
            <Pressable
              hitSlop={10}
              accessibilityLabel="Smazat trénink"
              onPress={() =>
                confirm('Smazat trénink?', `${s.planName} z ${formatDate(s.startedAt)}`, () =>
                  deleteSession(s.id),
                )
              }>
              <Ionicons name="trash-outline" size={18} color={theme.textSecondary} />
            </Pressable>
          </View>
          {s.exercises
            .filter((e) => e.sets.some((x) => x.done))
            .map((e) => {
              const ex = getExercise(e.exerciseId);
              return (
                <ThemedText key={e.exerciseId} type="small" themeColor="textSecondary">
                  {ex?.name}:{' '}
                  {e.sets
                    .filter((x) => x.done)
                    .map((x) => formatValue(ex, x.value))
                    .join(', ')}
                </ThemedText>
              );
            })}
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  bestRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.two, gap: Spacing.two },
  historyHead: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.two },
});
