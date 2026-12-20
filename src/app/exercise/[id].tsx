import { router, Stack, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { BarChart } from '@/components/bar-chart';
import { LymphNotice } from '@/components/lymph-notice';
import { ExerciseAnimation } from '@/components/exercise-animation';
import { ExerciseRow } from '@/components/exercise-row';
import { ThemedText } from '@/components/themed-text';
import { Card, DifficultyDots, EmptyState, SectionTitle, Screen } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { CategoryLabels, formatValue, getExercise } from '@/data/exercises';
import { suitability } from '@/data/profiles';
import { SKILLS } from '@/data/skills';
import { exerciseHistory } from '@/lib/stats';
import { useAppStore } from '@/store/app-store';

export default function ExerciseDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { sessions, profile } = useAppStore();
  const exercise = getExercise(id);

  if (!exercise) return <EmptyState icon="alert-circle" title="Cvik nenalezen" />;

  const easier = exercise.easier ? getExercise(exercise.easier) : undefined;
  const harder = exercise.harder ? getExercise(exercise.harder) : undefined;
  const history = exerciseHistory(sessions, exercise.id).slice(-10);
  const inSkills = SKILLS.filter((s) => s.steps.some((st) => st.exerciseId === exercise.id));
  const open = (eid: string) => router.push({ pathname: '/exercise/[id]', params: { id: eid } });

  return (
    <Screen>
      <Stack.Screen options={{ title: exercise.name }} />
      <ExerciseAnimation exerciseId={exercise.id} />
      <View style={styles.meta}>
        <ThemedText type="small" themeColor="textSecondary">
          {CategoryLabels[exercise.category]} · {exercise.measure === 'time' ? 'výdrž' : 'opakování'}
        </ThemedText>
        <DifficultyDots value={exercise.difficulty} />
      </View>

      <ThemedText>{exercise.description}</ThemedText>

      {profile.id !== 'general' && (suitability(profile, exercise) !== 'ok' || profile.notes[exercise.id]) && (
        <Card>
          <ThemedText
            type="smallBold"
            themeColor={suitability(profile, exercise) === 'caution' ? 'danger' : 'success'}>
            {suitability(profile, exercise) === 'recommended'
              ? `✓ Doporučeno pro profil ${profile.label}`
              : suitability(profile, exercise) === 'caution'
                ? `⚠ Pro profil ${profile.label} jen s průpravou a opatrně`
                : `Profil ${profile.label}`}
          </ThemedText>
          {profile.notes[exercise.id] && <ThemedText type="small">{profile.notes[exercise.id]}</ThemedText>}
          {suitability(profile, exercise) === 'caution' && easier && (
            <ThemedText type="small" themeColor="textSecondary">
              Začni lehčí variantou: {easier.name}.
            </ThemedText>
          )}
        </Card>
      )}

      {exercise.category === 'lymph' && <LymphNotice />}

      <SectionTitle>Technika</SectionTitle>
      <Card>
        {exercise.cues.map((c) => (
          <ThemedText key={c} type="small">
            • {c}
          </ThemedText>
        ))}
      </Card>

      <View style={styles.tags}>
        <Card style={{ flex: 1 }}>
          <ThemedText type="smallBold">Svaly</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {exercise.muscles.join(', ')}
          </ThemedText>
        </Card>
        <Card style={{ flex: 1 }}>
          <ThemedText type="smallBold">Vybavení</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {exercise.equipment.length ? exercise.equipment.join(', ') : 'žádné'}
          </ThemedText>
        </Card>
      </View>

      {(easier || harder) && <SectionTitle>Progrese</SectionTitle>}
      {easier && <ExerciseRow exercise={easier} subtitle="Lehčí varianta" onPress={() => open(easier.id)} />}
      {harder && <ExerciseRow exercise={harder} subtitle="Těžší varianta" onPress={() => open(harder.id)} />}

      {history.length > 0 && (
        <>
          <SectionTitle>Tvoje nejlepší série</SectionTitle>
          <Card>
            <BarChart
              data={history.map((h) => {
                const d = new Date(h.ts);
                return { label: `${d.getDate()}.${d.getMonth() + 1}.`, value: h.best };
              })}
            />
            <ThemedText type="small" themeColor="textSecondary">
              Rekord: {formatValue(exercise, Math.max(...history.map((h) => h.best)))}
            </ThemedText>
          </Card>
        </>
      )}

      {inSkills.length > 0 && (
        <>
          <SectionTitle>Součást dovedností</SectionTitle>
          {inSkills.map((s) => (
            <Card key={s.id} onPress={() => router.push({ pathname: '/skill/[id]', params: { id: s.id } })}>
              <ThemedText type="smallBold">{s.name}</ThemedText>
            </Card>
          ))}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  meta: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  tags: { flexDirection: 'row', gap: Spacing.two },
});
