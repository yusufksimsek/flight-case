import { useCallback, useEffect, useState } from 'react';

import { isAbortError, toUserMessage } from '../../api/client';
import { fetchFlightDetail } from '../../api/flightsApi';
import type { FlightDto } from '../../api/types';

export type FlightDetailState =
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'loaded'; flight: FlightDto };

export function useFlightDetail(id: string) {
  const [state, setState] = useState<FlightDetailState>({ kind: 'loading' });

  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    fetchFlightDetail(id, controller.signal).then(
      (res) => setState({ kind: 'loaded', flight: res.item }),
      (error: unknown) => {
        if (isAbortError(error)) return;
        setState({ kind: 'error', message: toUserMessage(error) });
      },
    );

    return () => controller.abort(); // Leaving the screen (or retrying) cancels the request that is still running.
  }, [id, attempt]);

  const retry = useCallback(() => {
    setState({ kind: 'loading' });
    setAttempt((n) => n + 1);
  }, []);

  return { state, retry };
}
