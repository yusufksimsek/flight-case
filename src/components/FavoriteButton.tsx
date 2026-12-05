import { Ionicons } from '@react-native-vector-icons/ionicons';
import { Pressable, StyleSheet } from 'react-native';

import { useFavoritesStore, useIsFavorite } from '../features/favorites/favoritesStore';
import { colors } from './theme';

export function FavoriteButton({ flightId }: { flightId: string }) {
  const isFavorite = useIsFavorite(flightId);
  const toggle = useFavoritesStore((state) => state.toggle);

  return (
    <Pressable
      onPress={() => toggle(flightId)}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={isFavorite ? 'Favorilerden çıkar' : 'Favorilere ekle'}
      accessibilityState={{ selected: isFavorite }}
    >
      <Ionicons
        name={isFavorite ? 'heart' : 'heart-outline'}
        size={26}
        color={isFavorite ? colors.favorite : colors.muted}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.5 },
});
