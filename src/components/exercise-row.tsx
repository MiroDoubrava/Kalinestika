import Ionicons from '@expo/vector-icons/Ionicons';
import { StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { CategoryLabels } from '@/data/exercises';
import type { Exercise } from '@/data/types';
import { useTheme } from '@/hooks/use-theme';
import { useAppStore } from '@/store/app-store';

import { SuitabilityBadge } from './profile';
import { ThemedText } from './themed-text';
import { Card, DifficultyDots } from './ui';

export function ExerciseRow({
  exercise,
  subtitle,
  onPress,
  right,
}: {
  exercise: Exercise;
  subtitle?: string;
  onPress?: () => void;
  right?: React.ReactNode;
}) {
  const theme = useTheme();
  const { profile } = useAppStore();
  return (
    <Card onPress={onPress} style={styles.row}>
      <View style={{ flex: 1, gap: 2 }}>
        <ThemedText type="smallBold">{exercise.name}</ThemedText>
        <View style={styles.meta}>
          <ThemedText type="small" themeColor="textSecondary">
            {subtitle ?? CategoryLabels[exercise.category]}
          </ThemedText>
          <DifficultyDots value={exercise.difficulty} />
          <SuitabilityBadge profile={profile} exercise={exercise} />
        </View>
      </View>
      {right ?? (onPress && <Ionicons name="chevron-forward" size={18} color={theme.textSecondary} />)}
    </Card>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three },
  meta: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: Spacing.two },
});
