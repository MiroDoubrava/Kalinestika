import { router } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { Card, ProgressBar, Screen } from '@/components/ui';
import { getExercise } from '@/data/exercises';
import { SKILLS } from '@/data/skills';
import { useAppStore } from '@/store/app-store';

export default function SkillsScreen() {
  const { skillProgress } = useAppStore();
  return (
    <Screen>
      <ThemedText type="small" themeColor="textSecondary">
        Každá dovednost je cesta krok za krokem. Po splnění cíle kroku postup na další.
      </ThemedText>
      {SKILLS.map((s) => {
        const step = skillProgress[s.id] ?? 0;
        const done = step >= s.steps.length;
        return (
          <Card key={s.id} onPress={() => router.push({ pathname: '/skill/[id]', params: { id: s.id } })}>
            <ThemedText type="smallBold">{s.name}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {s.description}
            </ThemedText>
            <ProgressBar value={step / s.steps.length} />
            <ThemedText type="small" themeColor={done ? 'success' : 'textSecondary'}>
              {done
                ? 'Zvládnuto 🎉'
                : `Krok ${step + 1}/${s.steps.length}: ${getExercise(s.steps[step].exerciseId)?.name}`}
            </ThemedText>
          </Card>
        );
      })}
    </Screen>
  );
}
