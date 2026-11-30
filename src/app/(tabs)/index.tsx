import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ProfileSwitcher } from '@/components/profile';
import { ThemedText } from '@/components/themed-text';
import { Button, Card, ProgressBar, SectionTitle, Screen } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { formatTarget, getExercise } from '@/data/exercises';
import { isForProfile } from '@/data/profiles';
import { SKILLS } from '@/data/skills';
import { completedSets, formatDate, sessionsThisWeek, weekStreak } from '@/lib/stats';
import { useAppStore } from '@/store/app-store';

export default function TodayScreen() {
  const { sessions, plans, skillProgress, profile } = useAppStore();

  const last = sessions[0];
  const forProfile = plans.filter((p) => isForProfile(p.audience, profile.id));
  const lastPlan = last && plans.find((p) => p.id === last.planId);
  const suggested =
    (lastPlan && isForProfile(lastPlan.audience, profile.id) ? lastPlan : undefined) ??
    (profile.id !== 'general' ? forProfile.find((p) => p.audience?.includes(profile.id)) : undefined) ??
    forProfile[0] ??
    plans[0];
  const tip = profile.tips.length ? profile.tips[new Date().getDate() % profile.tips.length] : undefined;
  const activeSkills = SKILLS.filter((s) => (skillProgress[s.id] ?? 0) > 0).slice(0, 3);

  return (
    <Screen>
      <ProfileSwitcher />
      {profile.id !== 'general' && (
        <Card>
          <ThemedText type="smallBold">Profil {profile.label}</ThemedText>
          <ThemedText type="small" themeColor="textSecondary">
            {profile.description}
          </ThemedText>
          {tip && <ThemedText type="small">💡 {tip}</ThemedText>}
          <ThemedText type="small" themeColor="textSecondary" style={styles.disclaimer}>
            Máš-li zdravotní potíže (srdce, tlak, klouby, osteoporóza), poraď se před začátkem s lékařem.
          </ThemedText>
        </Card>
      )}
      <View style={styles.stats}>
        <Stat label="Tento týden" value={sessionsThisWeek(sessions)} />
        <Stat label="Týdnů v řadě" value={weekStreak(sessions)} />
        <Stat label="Celkem" value={sessions.length} />
      </View>

      <SectionTitle>{lastPlan === suggested ? 'Pokračuj' : 'Doporučený trénink'}</SectionTitle>
      <Card>
        <ThemedText type="subtitle" style={styles.planTitle}>
          {suggested.name}
        </ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {suggested.items
            .map((i) => `${getExercise(i.exerciseId)?.name} ${formatTarget(getExercise(i.exerciseId), i.sets, i.value)}`)
            .join(' · ')}
        </ThemedText>
        <Button
          title="Spustit trénink"
          icon="play"
          onPress={() => router.push({ pathname: '/workout/[planId]', params: { planId: suggested.id } })}
        />
        <Button title="Vybrat jiný plán" variant="secondary" onPress={() => router.push('/plans')} />
      </Card>

      {activeSkills.length > 0 && (
        <>
          <SectionTitle>Rozpracované dovednosti</SectionTitle>
          {activeSkills.map((s) => {
            const step = skillProgress[s.id] ?? 0;
            return (
              <Card
                key={s.id}
                onPress={() => router.push({ pathname: '/skill/[id]', params: { id: s.id } })}>
                <ThemedText type="smallBold">{s.name}</ThemedText>
                <ProgressBar value={step / s.steps.length} />
                <ThemedText type="small" themeColor="textSecondary">
                  {step >= s.steps.length
                    ? 'Zvládnuto 🎉'
                    : `Krok ${step + 1}/${s.steps.length}: ${getExercise(s.steps[step].exerciseId)?.name}`}
                </ThemedText>
              </Card>
            );
          })}
        </>
      )}

      {last && (
        <>
          <SectionTitle>Poslední trénink</SectionTitle>
          <Card onPress={() => router.push('/progress')}>
            <ThemedText type="smallBold">{last.planName}</ThemedText>
            <ThemedText type="small" themeColor="textSecondary">
              {formatDate(last.startedAt)} · {completedSets(last)} sérií
            </ThemedText>
          </Card>
        </>
      )}
    </Screen>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <Card style={styles.stat}>
      <ThemedText type="subtitle">{value}</ThemedText>
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
    </Card>
  );
}

const styles = StyleSheet.create({
  stats: { flexDirection: 'row', gap: Spacing.two },
  stat: { flex: 1, alignItems: 'center', gap: 0 },
  planTitle: { fontSize: 22, lineHeight: 28 },
  disclaimer: { fontSize: 12, lineHeight: 16 },
});
