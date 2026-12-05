import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { FlightSort } from '../api/types';
import { colors, spacing } from './theme';

type Props = {
  sort: FlightSort;
  onlyDirect: boolean;
  onSortChange: (sort: FlightSort) => void;
  onOnlyDirectChange: (value: boolean) => void;
};

const SORT_OPTIONS: { value: FlightSort; label: string }[] = [
  { value: 'price', label: 'En düşük fiyat' },
  { value: 'duration', label: 'En kısa süre' },
];

/** Selection is shown with a ✓ as well as color, and exposed via accessibilityState. */
export function ListControls({ sort, onlyDirect, onSortChange, onOnlyDirectChange }: Props) {
  return (
    <View style={styles.container}>
      <Chip
        label="Yalnızca direkt"
        selected={onlyDirect}
        role="checkbox"
        onPress={() => onOnlyDirectChange(!onlyDirect)}
      />
      <View style={styles.sortGroup} accessibilityRole="radiogroup" accessibilityLabel="Sıralama">
        {SORT_OPTIONS.map((option) => (
          <Chip
            key={option.value}
            label={option.label}
            selected={sort === option.value}
            role="radio"
            onPress={() => onSortChange(option.value)}
          />
        ))}
      </View>
    </View>
  );
}

type ChipProps = { label: string; selected: boolean; role: 'checkbox' | 'radio'; onPress: () => void };

function Chip({ label, selected, role, onPress }: ChipProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole={role}
      accessibilityLabel={label}
      accessibilityState={{ checked: selected }}
      style={({ pressed }) => [styles.chip, selected && styles.chipSelected, pressed && styles.pressed]}
    >
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
        {selected ? '✓ ' : ''}
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  sortGroup: { flexDirection: 'row', gap: spacing.sm },
  chip: {
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipSelected: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  pressed: { opacity: 0.7 },
  chipText: { fontSize: 14, color: colors.text },
  chipTextSelected: { color: colors.primary, fontWeight: '600' },
});
