import { useCallback, useEffect, useReducer, useRef } from 'react';

import { isAbortError, toUserMessage } from '../../api/client';
import { DEFAULT_PAGE_SIZE, fetchFlights } from '../../api/flightsApi';
import {
  createInitialState,
  DEFAULT_QUERY,
  flightListReducer,
  type ListQuery,
  selectListView,
} from './flightListReducer';

type InFlight = { generation: number; page: number; controller: AbortController };

export function useFlightList(initialQuery: ListQuery = DEFAULT_QUERY) {
  const [state, dispatch] = useReducer(flightListReducer, initialQuery, createInitialState);
  // dispatch, sends action to reducer 

  const queryRef = useRef(initialQuery);
  const generationRef = useRef(0);
  const inFlight = useRef<InFlight | null>(null);

  const requestPage = useCallback((page: number) => {
    if (inFlight.current) return;

    const generation = generationRef.current;
    const controller = new AbortController();
    inFlight.current = { generation, page, controller };
    dispatch({ type: 'pageRequested', generation, page });

    fetchFlights({ ...queryRef.current, page, limit: DEFAULT_PAGE_SIZE }, controller.signal)
      .then(
        (res) => dispatch({ type: 'pageLoaded', generation, page, items: res.items, meta: res.meta }),
        (error: unknown) => {
          if (isAbortError(error)) return;
          dispatch({ type: 'pageFailed', generation, page, message: toUserMessage(error) });
        },
      )
      .finally(() => {
        if (inFlight.current?.controller === controller) inFlight.current = null;
      });
  }, []);

  const cancelInFlight = () => {
    inFlight.current?.controller.abort();
    inFlight.current = null;
  };

  useEffect(() => {
    requestPage(1);
    return cancelInFlight;
  }, [requestPage]);

  const changeQuery = useCallback(
    (patch: Partial<ListQuery>) => {
      const next = { ...queryRef.current, ...patch };
      if (next.sort === queryRef.current.sort && next.onlyDirect === queryRef.current.onlyDirect) return;

      cancelInFlight();
      queryRef.current = next;
      generationRef.current += 1;
      dispatch({ type: 'queryChanged', query: next, generation: generationRef.current });
      requestPage(1);
    },
    [requestPage],
  );

  const { hasMore, error, loadedPage } = state;

  const loadMore = useCallback(() => {
    if (loadedPage === 0 || !hasMore || error) return;
    requestPage(loadedPage + 1);
  }, [loadedPage, hasMore, error, requestPage]);

  const retry = useCallback(() => requestPage(loadedPage + 1), [loadedPage, requestPage]);

  return {
    query: state.query,
    items: state.items,
    total: state.total,
    view: selectListView(state),
    setSort: (sort: ListQuery['sort']) => changeQuery({ sort }),
    setOnlyDirect: (onlyDirect: boolean) => changeQuery({ onlyDirect }),
    loadMore,
    retry,
  };
}
