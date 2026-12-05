import type { FlightDto, FlightListMeta, FlightSort } from '../../api/types';

export type ListQuery = { // selected filter 
  sort: FlightSort;
  onlyDirect: boolean;
};

export const DEFAULT_QUERY: ListQuery = { sort: 'price', onlyDirect: false };

export type FlightListState = {
  query: ListQuery; 
  generation: number;
  items: FlightDto[];
  loadedPage: number;
  total: number | null;
  hasMore: boolean;
  pendingPage: number | null;
  error: string | null;
};

export type FlightListAction = // event manager
  | { type: 'queryChanged'; query: ListQuery; generation: number }
  | { type: 'pageRequested'; generation: number; page: number }
  | { type: 'pageLoaded'; generation: number; page: number; items: FlightDto[]; meta: FlightListMeta }
  | { type: 'pageFailed'; generation: number; page: number; message: string };

export function createInitialState(query: ListQuery = DEFAULT_QUERY): FlightListState {
  return {
    query,
    generation: 0,
    items: [],
    loadedPage: 0,
    total: null,
    hasMore: false,
    pendingPage: null,
    error: null,
  };
}

export function flightListReducer(state: FlightListState, action: FlightListAction): FlightListState { // takes action, create state 
  if (action.type === 'queryChanged') {
    return { ...createInitialState(action.query), generation: action.generation };
  }

  if (action.generation !== state.generation) return state; // p1

  switch (action.type) {
    case 'pageRequested':
      return { ...state, pendingPage: action.page, error: null };

    case 'pageLoaded': {
      if (action.page !== state.loadedPage + 1) return state;
      const known = new Set(state.items.map((f) => f.id));
      return {
        ...state,
        items: [...state.items, ...action.items.filter((f) => !known.has(f.id))],
        loadedPage: action.page,
        total: action.meta.total,
        hasMore: action.meta.hasMore,
        pendingPage: null,
        error: null,
      };
    }

    case 'pageFailed':
      // Keep the data we already have; only record the error.
      return { ...state, pendingPage: null, error: action.message };
  }
}

export type ListView = // which state the screen shows.
  | { kind: 'initialLoading' }
  | { kind: 'initialError'; message: string }
  | { kind: 'empty' }
  | { kind: 'list'; loadingMore: boolean; loadMoreError: string | null };

export function selectListView(state: FlightListState): ListView {
  if (state.loadedPage === 0) {
    if (state.error && state.pendingPage === null) return { kind: 'initialError', message: state.error };
    return { kind: 'initialLoading' };
  }
  if (state.items.length === 0) return { kind: 'empty' };
  return {
    kind: 'list',
    loadingMore: state.pendingPage !== null,
    loadMoreError: state.pendingPage === null ? state.error : null,
  };
}
