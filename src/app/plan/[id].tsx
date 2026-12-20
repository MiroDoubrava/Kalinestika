import { router, Stack, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { ExerciseRow } from '@/components/exercise-row';
import { LymphNotice } from '@/components/lymph-notice';
import { ThemedText } from '@/components/themed-text';
import { Button, EmptyState, SectionTitle, Screen } from '@/components/ui';
import { Spacing } from '@/constants/theme';
import { formatTarget, getExercise } from '@/data/exercises';
import { adjustedRest } from '@/data/profiles';
import { confirm } from '@/lib/confirm';
import { newId, useAppStore } from '@/store/app-store';

export default function PlanDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { getPlan, deletePlan, savePlan, profile } = useAppStore();
  const plan = getPlan(id);

  if (!plan) return <EmptyState icon="alert-circle" title="Plán nenalezen" />;

  const duplicate = () => {
    const copy = { ...plan, id: newId('plan'), name: `${plan.name} (kopie)`, builtIn: false };
    savePlan(copy);
    router.replace({ pathname: '/plan/edit', params: { id: copy.id } });
  };

  return (
    <Screen>
      <Stack.Screen options={{ title: plan.name }} />
      {!!plan.description && <ThemedText themeColor="textSecondary">{plan.description}</ThemedText>}
      <Button
        title="Spustit trénink"
        icon="play"
        onPress={() => router.push({ pathname: '/workout/[planId]', params: { planId: plan.id } })}
      />
      {profile.restMultiplier !== 1 && (
        <ThemedText type="small" themeColor="textSecondary">
          Pauzy jsou prodloužené o {Math.round((profile.restMultiplier - 1) * 100)} % pro profil {profile.label}.
        </ThemedText>
      )}
      {plan.id.startsWith('lymph') && <LymphNotice />}
      <SectionTitle>Cviky</SectionTitle>
      {plan.items.map((item, i) => {
        const ex = getExercise(item.exerciseId);
        if (!ex) return null;
        return (
          <ExerciseRow
            key={item.exerciseId + i}
            exercise={ex}
            subtitle={`${formatTarget(ex, item.sets, item.value)} · pauza ${adjustedRest(profile, item.restSec)} s`}
            onPress={() => router.push({ pathname: '/exercise/[id]', params: { id: ex.id } })}
          />
        );
      })}
      <View style={styles.actions}>
        {plan.builtIn ? (
          <Button title="Upravit kopii" icon="copy" variant="secondary" onPress={duplicate} style={{ flex: 1 }} />
        ) : (
          <>
            <Button
              title="Upravit"
              icon="create"
              variant="secondary"
              style={{ flex: 1 }}
              onPress={() => router.push({ pathname: '/plan/edit', params: { id: plan.id } })}
            />
            <Button
              title="Smazat"
              icon="trash"
              variant="danger"
              style={{ flex: 1 }}
              onPress={() =>
                confirm('Smazat plán?', plan.name, () => {
                  deletePlan(plan.id);
                  router.back();
                })
              }
            />
          </>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', gap: Spacing.two, marginTop: Spacing.two },
});
