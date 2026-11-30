import { StyleSheet, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

import { ThemedText } from './themed-text';

export type Bar = { label: string; value: number };

/** Jednoduchý sloupcový graf bez externích knihoven. */
export function BarChart({ data, height = 120 }: { data: Bar[]; height?: number }) {
  const theme = useTheme();
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <View style={{ gap: Spacing.one }}>
      <View style={[styles.bars, { height }]}>
        {data.map((d, i) => (
          <View key={i} style={styles.col}>
            {d.value > 0 && (
              <ThemedText type="small" themeColor="textSecondary" style={styles.value}>
                {d.value}
              </ThemedText>
            )}
            <View
              style={[
                styles.bar,
                {
                  height: d.value > 0 ? Math.max(4, (d.value / max) * (height - 20)) : 2,
                  backgroundColor: d.value > 0 ? theme.accent : theme.backgroundSelected,
                },
              ]}
            />
          </View>
        ))}
      </View>
      <View style={styles.labels}>
        {data.map((d, i) => (
          <ThemedText key={i} type="small" themeColor="textSecondary" style={styles.label} numberOfLines={1}>
            {d.label}
          </ThemedText>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bars: { flexDirection: 'row', alignItems: 'flex-end', gap: 4 },
  col: { flex: 1, alignItems: 'center', justifyContent: 'flex-end' },
  bar: { width: '100%', maxWidth: 28, borderTopLeftRadius: 4, borderTopRightRadius: 4 },
  value: { fontSize: 11, lineHeight: 14 },
  labels: { flexDirection: 'row', gap: 4 },
  label: { flex: 1, textAlign: 'center', fontSize: 10, lineHeight: 14 },
});
