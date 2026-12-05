import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

type FavoritesState = {
  ids: string[];
  hydrated: boolean; // hasRead
  toggle: (id: string) => void;
};

export const useFavoritesStore = create<FavoritesState>()(
  persist( // save store to phone too
    (set, get) => ({
      ids: [],
      hydrated: false,
      toggle: (id) => {
        if (!get().hydrated) return;
        set((state) => ({
          ids: state.ids.includes(id) ? state.ids.filter((x) => x !== id) : [...state.ids, id],
        }));
      },
    }),
    {
      name: 'favorites',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ ids: state.ids }), 
      onRehydrateStorage: () => (_state, error) => {
        if (!error) useFavoritesStore.setState({ hydrated: true });
      },
    },
  ),
);

export function useIsFavorite(id: string): boolean {
  return useFavoritesStore((state) => state.ids.includes(id));
}
