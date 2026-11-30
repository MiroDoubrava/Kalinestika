import Ionicons from '@expo/vector-icons/Ionicons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button, Card, Chip, SectionTitle, Screen, Stepper } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { CategoryLabels, EXERCISES, getExercise } from '@/data/exercises';
import type { Category, PlanItem } from '@/data/types';
import { useTheme } from '@/hooks/use-theme';
import { newId, useAppStore } from '@/store/app-store';

const CATEGORIES = Object.keys(CategoryLabels) as Category[];

export default function PlanEditor() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const theme = useTheme();
  const { getPlan, savePlan } = useAppStore();
  const existing = id ? getPlan(id) : undefined;

  const [name, setName] = useState(existing?.name ?? '');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [items, setItems] = useState<PlanItem[]>(existing?.items ?? []);
  const [picking, setPicking] = useState(items.length === 0);
  const [category, setCategory] = useState<Category>('push');

  const update = (i: number, patch: Partial<PlanItem>) =>
    setItems((list) => list.map((it, j) => (j === i ? { ...it, ...patch } : it)));
  const move = (i: number, dir: -1 | 1) =>
    setItems((list) => {
      const j = i + dir;
      if (j < 0 || j >= list.length) return list;
      const copy = [...list];
      [copy[i], copy[j]] = [copy[j], copy[i]];
      return copy;
    });

  const add = (exerciseId: string) => {
    const ex = getExercise(exerciseId);
    setItems((list) => [
      ...list,
      { exerciseId, sets: 3, value: ex?.measure === 'time' ? 20 : 8, restSec: 90 },
    ]);
    setPicking(false);
  };

  const canSave = name.trim().length > 0 && items.length > 0;
  const save = () => {
    const plan = { id: existing?.id ?? newId('plan'), name: name.trim(), description: description.trim(), items };
    savePlan(plan);
    if (existing) router.back();
    else router.replace({ pathname: '/plan/[id]', params: { id: plan.id } });
  };

  const inputStyle = [
    styles.input,
    { backgroundColor: theme.backgroundElement, color: theme.text, borderColor: theme.border },
  ];

  return (
    <Screen>
      <Stack.Screen options={{ title: existing ? 'Upravit plán' : 'Nový plán' }} />
      <TextInput
        value={name}
        onChangeText={setName}
        placeholder="Název plánu"
        placeholderTextColor={theme.textSecondary}
        style={inputStyle}
      />
      <TextInput
        value={description}
        onChangeText={setDescription}
        placeholder="Popis (volitelné)"
        placeholderTextColor={theme.textSecondary}
        style={inputStyle}
        multiline
      />

      <SectionTitle>Cviky ({items.length})</SectionTitle>
      {items.map((item, i) => {
        const ex = getExercise(item.exerciseId);
        const isTime = ex?.measure === 'time';
        return (
          <Card key={item.exerciseId + i}>
            <View style={styles.itemHead}>
              <ThemedText type="smallBold" style={{ flex: 1 }}>
                {ex?.name}
              </ThemedText>
              <Pressable hitSlop={8} onPress={() => move(i, -1)}>
                <Ionicons name="chevron-up" size={20} color={theme.textSecondary} />
              </Pressable>
              <Pressable hitSlop={8} onPress={() => move(i, 1)}>
                <Ionicons name="chevron-down" size={20} color={theme.textSecondary} />
              </Pressable>
              <Pressable hitSlop={8} onPress={() => setItems((l) => l.filter((_, j) => j !== i))}>
                <Ionicons name="close" size={20} color={theme.danger} />
              </Pressable>
            </View>
            <Row label="Série">
              <Stepper value={item.sets} min={1} onChange={(v) => update(i, { sets: v })} />
            </Row>
            <Row label={isTime ? 'Výdrž' : 'Opakování'}>
              <Stepper
                value={item.value}
                min={1}
                step={isTime ? 5 : 1}
                suffix={isTime ? ' s' : ''}
                onChange={(v) => update(i, { value: v })}
              />
            </Row>
            <Row label="Pauza">
              <Stepper
                value={item.restSec}
                min={0}
                step={15}
                suffix=" s"
                onChange={(v) => update(i, { restSec: v })}
              />
            </Row>
          </Card>
        );
      })}

      {picking ? (
        <Card>
          <ThemedText type="smallBold">Přidat cvik</ThemedText>
          <View style={styles.chips}>
            {CATEGORIES.map((c) => (
              <Chip key={c} label={CategoryLabels[c]} selected={c === category} onPress={() => setCategory(c)} />
            ))}
          </View>
          {EXERCISES.filter((e) => e.category === category)
            .sort((a, b) => a.difficulty - b.difficulty)
            .map((e) => (
              <Pressable key={e.id} onPress={() => add(e.id)} style={styles.pickRow}>
                <Ionicons name="add-circle-outline" size={20} color={theme.accent} />
                <ThemedText type="small">{e.name}</ThemedText>
              </Pressable>
            ))}
          {items.length > 0 && <Button title="Zavřít" variant="secondary" onPress={() => setPicking(false)} />}
        </Card>
      ) : (
        <Button title="Přidat cvik" icon="add" variant="secondary" onPress={() => setPicking(true)} />
      )}

      <Button title="Uložit plán" icon="save" disabled={!canSave} onPress={save} />
    </Screen>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.row}>
      <ThemedText type="small" themeColor="textSecondary">
        {label}
      </ThemedText>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.three,
    paddingVertical: 10,
    fontSize: 16,
  },
  itemHead: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two },
  pickRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, paddingVertical: 6 },
});
