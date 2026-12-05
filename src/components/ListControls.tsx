import { Ionicons } from '@react-native-vector-icons/ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { FlightSort } from '../api/types';
import { colors, spacing } from './theme';

const SORT_OPTIONS: { value: FlightSort; label: string }[] = [
  { value: 'price', label: 'En düşük fiyat' },
  { value: 'duration', label: 'En kısa süre' },
];

type SortControlProps = { sort: FlightSort; onChange: (sort: FlightSort) => void };

/**
 * Sort as a segmented control: two halves of one box, one always filled.
 * The shape says "exactly one is chosen", because the service always sorts.
 */
export function SortControl({ sort, onChange }: SortControlProps) {
  return (
    <View style={styles.track} accessibilityRole="radiogroup" accessibilityLabel="Sıralama">
      {SORT_OPTIONS.map((option) => {
        const selected = sort === option.value;
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            accessibilityRole="radio"
            accessibilityLabel={option.label}
            accessibilityState={{ checked: selected }}
            style={({ pressed }) => [styles.segment, selected && styles.segmentSelected, pressed && styles.pressed]}
          >
            <Text style={[styles.segmentText, selected && styles.segmentTextSelected]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

type DirectOnlyCheckboxProps = { value: boolean; onChange: (value: boolean) => void };

/** The direct-only filter as a checkbox: it can simply be on or off. */
export function DirectOnlyCheckbox({ value, onChange }: DirectOnlyCheckboxProps) {
  return (
    <Pressable
      onPress={() => onChange(!value)}
      accessibilityRole="checkbox"
      accessibilityLabel="Yalnızca direkt"
      accessibilityState={{ checked: value }}
      hitSlop={spacing.sm}
      style={({ pressed }) => [styles.checkbox, pressed && styles.pressed]}
    >
      <Ionicons
        name={value ? 'checkbox' : 'square-outline'}
        size={16}
        color={value ? colors.primary : colors.muted}
      />
      <Text style={styles.checkboxText}>Yalnızca direkt</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    padding: 2,
    borderRadius: 10,
    backgroundColor: colors.border,
  },
  segment: {
    flex: 1,
    minHeight: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  segmentSelected: { backgroundColor: colors.surface },
  segmentText: { fontSize: 14, color: colors.muted },
  segmentTextSelected: { color: colors.text, fontWeight: '600' },
  checkbox: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  checkboxText: { fontSize: 13, color: colors.text },
  pressed: { opacity: 0.6 },
});
