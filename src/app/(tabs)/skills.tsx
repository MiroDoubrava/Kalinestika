import { router } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { Card, ProgressBar, SectionTitle, Screen } from '@/components/ui';
import { getExercise } from '@/data/exercises';
import { isForProfile } from '@/data/profiles';
import { SKILLS } from '@/data/skills';
import type { Skill } from '@/data/types';
import { useAppStore } from '@/store/app-store';

export default function SkillsScreen() {
  const { skillProgress, profile } = useAppStore();
  const recommended = SKILLS.filter((s) => isForProfile(s.audience, profile.id));
  const others = SKILLS.filter((s) => !isForProfile(s.audience, profile.id));
  const renderSkill = (s: Skill) => {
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
  };
  return (
    <Screen>
      <ThemedText type="small" themeColor="textSecondary">
        Každá dovednost je cesta krok za krokem. Po splnění cíle kroku postup na další.
      </ThemedText>
      {profile.id !== 'general' && <SectionTitle>Doporučeno pro profil {profile.label}</SectionTitle>}
      {recommended.map(renderSkill)}
      {others.length > 0 && (
        <SectionTitle>{profile.id === 'general' ? 'Další' : 'Pokročilé (s opatrností)'}</SectionTitle>
      )}
      {others.map(renderSkill)}
    </Screen>
  );
}
