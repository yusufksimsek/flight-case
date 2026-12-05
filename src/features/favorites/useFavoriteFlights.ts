import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import { isAbortError, toUserMessage } from '../../api/client';
import { fetchFlightsByIds } from '../../api/flightsApi';
import type { FlightDto } from '../../api/types';
import { useFavoritesStore } from './favoritesStore';

export type FavoriteFlightsState =
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'loaded'; flights: FlightDto[] };

export function useFavoriteFlights() {
  const ids = useFavoritesStore((state) => state.ids);
  const hydrated = useFavoritesStore((state) => state.hydrated);

  const [state, setState] = useState<FavoriteFlightsState>({ kind: 'loading' });
  const [attempt, setAttempt] = useState(0);

  // A tab stays mounted, so load on every visit to pick up favorites added elsewhere.
  useFocusEffect(
    useCallback(() => {
      if (!hydrated) return; // Wait for saved favorites, or we would load an empty list.

      // Load the favorites saved at this moment. Removing one later does not need a new request.
      const savedIds = useFavoritesStore.getState().ids;
      if (savedIds.length === 0) return;

      // Keep showing the old list while refreshing, unless a newly added favorite is missing from it.
      setState((prev) => {
        const hasAll =
          prev.kind === 'loaded' && savedIds.every((id) => prev.flights.some((flight) => flight.id === id));
        return hasAll ? prev : { kind: 'loading' };
      });

      const controller = new AbortController();

      fetchFlightsByIds(savedIds, controller.signal).then(
        (res) => setState({ kind: 'loaded', flights: res.items }),
        (error: unknown) => {
          if (isAbortError(error)) return;
          setState({ kind: 'error', message: toUserMessage(error) });
        },
      );

      return () => controller.abort(); // Leaving the tab cancels a request that is still running.
      // eslint-disable-next-line react-hooks/exhaustive-deps -- `attempt` is not read; changing it re-runs the load on retry.
    }, [hydrated, attempt]),
  );

  const retry = useCallback(() => {
    setState({ kind: 'loading' });
    setAttempt((n) => n + 1);
  }, []);

  let view: FavoriteFlightsState = state;
  if (hydrated && ids.length === 0) {
    // No favorites: nothing to load, show the empty state.
    view = { kind: 'loaded', flights: [] };
  } else if (state.kind === 'loaded') {
    // Hide flights removed from favorites at once, so the list matches the hearts.
    view = { kind: 'loaded', flights: state.flights.filter((flight) => ids.includes(flight.id)) };
  }

  return { state: view, retry };
}
