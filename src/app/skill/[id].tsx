import Ionicons from '@expo/vector-icons/Ionicons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button, Card, EmptyState, ProgressBar, Screen } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { formatTarget, getExercise } from '@/data/exercises';
import { getSkill } from '@/data/skills';
import { useTheme } from '@/hooks/use-theme';
import { formatDate, goalMet } from '@/lib/stats';
import { useAppStore } from '@/store/app-store';

export default function SkillDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const theme = useTheme();
  const { skillProgress, setSkillStep, sessions, savePlan } = useAppStore();
  const skill = getSkill(id);

  if (!skill) return <EmptyState icon="alert-circle" title="Dovednost nenalezena" />;

  const current = skillProgress[skill.id] ?? 0;
  const finished = current >= skill.steps.length;
  const currentStep = skill.steps[current];
  const met = currentStep ? goalMet(sessions, currentStep) : undefined;

  const trainCurrentStep = () => {
    if (!currentStep) return;
    const ex = getExercise(currentStep.exerciseId);
    const planId = `skill-${skill.id}`;
    savePlan({
      id: planId,
      name: `${skill.name}: ${ex?.name}`,
      description: `Trénink kroku ${current + 1} dovednosti ${skill.name}.`,
      items: [
        {
          exerciseId: currentStep.exerciseId,
          sets: currentStep.goal.sets,
          value: currentStep.goal.value,
          restSec: ex?.measure === 'time' ? 90 : 120,
        },
      ],
    });
    router.push({ pathname: '/workout/[planId]', params: { planId } });
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: skill.name }} />
      <ThemedText>{skill.description}</ThemedText>
      <ProgressBar value={current / skill.steps.length} />

      {skill.steps.map((step, i) => {
        const ex = getExercise(step.exerciseId);
        const state = i < current ? 'done' : i === current ? 'current' : 'locked';
        return (
          <Card
            key={step.exerciseId + i}
            onPress={() => router.push({ pathname: '/exercise/[id]', params: { id: step.exerciseId } })}
            style={[styles.step, state === 'current' && { borderColor: theme.accent, borderWidth: 2 }]}>
            <Ionicons
              name={state === 'done' ? 'checkmark-circle' : state === 'current' ? 'radio-button-on' : 'lock-closed'}
              size={24}
              color={state === 'done' ? theme.success : state === 'current' ? theme.accent : theme.textSecondary}
            />
            <View style={{ flex: 1 }}>
              <ThemedText type="smallBold" themeColor={state === 'locked' ? 'textSecondary' : 'text'}>
                {i + 1}. {ex?.name}
              </ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                Cíl: {formatTarget(ex, step.goal.sets, step.goal.value)}
              </ThemedText>
            </View>
          </Card>
        );
      })}

      {finished ? (
        <Card>
          <ThemedText type="smallBold" themeColor="success">
            Dovednost zvládnuta! 🎉
          </ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            Udržuj ji pravidelným tréninkem posledního kroku.
          </ThemedText>
        </Card>
      ) : (
        <>
          {met && (
            <Card>
              <ThemedText type="small" themeColor="success">
                Cíl tohoto kroku jsi splnil v tréninku {formatDate(met.startedAt)}. Můžeš postoupit dál!
              </ThemedText>
            </Card>
          )}
          <Button title="Trénovat aktuální krok" icon="play" onPress={trainCurrentStep} />
          <Button
            title="Označit krok jako splněný"
            icon="checkmark"
            variant="secondary"
            onPress={() => setSkillStep(skill.id, current + 1)}
          />
        </>
      )}
      {current > 0 && (
        <Button
          title="Vrátit o krok zpět"
          icon="arrow-undo"
          variant="secondary"
          onPress={() => setSkillStep(skill.id, current - 1)}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  step: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
});
