import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, TextInput } from 'react-native';

import { ExerciseRow } from '@/components/exercise-row';
import { Chip, EmptyState, Screen } from '@/components/ui';
import { Radius, Spacing } from '@/constants/theme';
import { CategoryLabels, EXERCISES } from '@/data/exercises';
import { suitability } from '@/data/profiles';
import type { Category } from '@/data/types';
import { useTheme } from '@/hooks/use-theme';
import { useAppStore } from '@/store/app-store';

const CATEGORIES = Object.keys(CategoryLabels) as Category[];

export default function ExercisesScreen() {
  const theme = useTheme();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<Category | null>(null);
  const [onlyRecommended, setOnlyRecommended] = useState(false);
  const { profile } = useAppStore();
  const is50 = profile.id !== 'general';

  const list = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('cs');
    return EXERCISES.filter(
      (e) =>
        (!category || e.category === category) &&
        (!q ||
          e.name.toLocaleLowerCase('cs').includes(q) ||
          e.muscles.some((m) => m.includes(q))) &&
        (!is50 || !onlyRecommended || suitability(profile, e) === 'recommended'),
    ).sort((a, b) => {
      if (is50) {
        const rank = { recommended: 0, ok: 1, caution: 2 };
        const d = rank[suitability(profile, a)] - rank[suitability(profile, b)];
        if (d !== 0) return d;
      }
      return a.difficulty - b.difficulty;
    });
  }, [query, category, onlyRecommended, profile, is50]);

  return (
    <Screen>
      <TextInput
        value={query}
        onChangeText={setQuery}
        placeholder="Hledat cvik nebo sval…"
        placeholderTextColor={theme.textSecondary}
        style={[
          styles.search,
          { backgroundColor: theme.backgroundElement, color: theme.text, borderColor: theme.border },
        ]}
      />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {is50 && (
          <Chip
            label={`✓ Doporučené (${profile.shortLabel})`}
            selected={onlyRecommended}
            onPress={() => setOnlyRecommended((v) => !v)}
          />
        )}
        <Chip label="Vše" selected={!category} onPress={() => setCategory(null)} />
        {CATEGORIES.map((c) => (
          <Chip key={c} label={CategoryLabels[c]} selected={category === c} onPress={() => setCategory(c)} />
        ))}
      </ScrollView>
      {list.length === 0 && <EmptyState icon="search" title="Nic nenalezeno" />}
      {list.map((e) => (
        <ExerciseRow
          key={e.id}
          exercise={e}
          onPress={() => router.push({ pathname: '/exercise/[id]', params: { id: e.id } })}
        />
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  search: {
    borderWidth: 1,
    borderRadius: Radius.md,
    paddingHorizontal: Spacing.three,
    paddingVertical: 10,
    fontSize: 16,
  },
  chips: { gap: Spacing.two },
});
