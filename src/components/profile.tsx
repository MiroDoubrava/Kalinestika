import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View } from 'react-native';

import { Radius } from '@/constants/theme';
import { PROFILE_LIST, suitability, type Profile } from '@/data/profiles';
import type { Exercise } from '@/data/types';
import { useTheme } from '@/hooks/use-theme';
import { useAppStore } from '@/store/app-store';

import { ThemedText } from './themed-text';

/** Segmentový přepínač profilu: Obecný / Muž 50+ / Žena 50+. */
export function ProfileSwitcher() {
  const theme = useTheme();
  const { profile, setProfile } = useAppStore();
  return (
    <View
      accessibilityRole="radiogroup"
      style={[styles.segment, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
      {PROFILE_LIST.map((p) => {
        const selected = p.id === profile.id;
        return (
          <Pressable
            key={p.id}
            accessibilityRole="radio"
            accessibilityState={{ selected }}
            onPress={() => setProfile(p.id)}
            style={[styles.option, selected && { backgroundColor: theme.accent }]}>
            <ThemedText type="smallBold" style={{ color: selected ? theme.accentText : theme.text }}>
              {p.label}
            </ThemedText>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Štítek vhodnosti cviku pro aktuální profil (u obecného profilu se nezobrazuje). */
export function SuitabilityBadge({ profile, exercise }: { profile: Profile; exercise: Exercise }) {
  const theme = useTheme();
  if (profile.id === 'general') return null;
  const s = suitability(profile, exercise);
  if (s === 'ok') return null;
  const color = s === 'recommended' ? theme.success : theme.danger;
  return (
    <View style={[styles.badge, { borderColor: color }]}>
      <Ionicons name={s === 'recommended' ? 'checkmark' : 'warning-outline'} size={12} color={color} />
      <ThemedText type="small" style={[styles.badgeText, { color }]}>
        {s === 'recommended' ? 'Doporučeno' : 'Opatrně'}
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  segment: {
    flexDirection: 'row',
    borderRadius: Radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 3,
    gap: 3,
  },
  option: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
    borderRadius: Radius.sm,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    borderWidth: 1,
    borderRadius: Radius.pill,
    paddingHorizontal: 6,
    paddingVertical: 1,
  },
  badgeText: { fontSize: 11, lineHeight: 14 },
});
