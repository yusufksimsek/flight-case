import type { FlightDto, FlightListMeta } from '../../api/types';
import { createInitialState, flightListReducer, type FlightListState } from './flightListReducer';

/** A minimal flight; only the id matters for these tests. */
function flight(id: string): FlightDto {
  return {
    id,
    flightNumber: id,
    airline: 'Test Air',
    origin: { code: 'IST', city: 'İstanbul', name: 'İstanbul Havalimanı' },
    destination: { code: 'AYT', city: 'Antalya', name: 'Antalya Havalimanı' },
    departureAt: '2026-10-15T08:00:00+03:00',
    arrivalAt: '2026-10-15T09:20:00+03:00',
    durationMinutes: 80,
    stops: 0,
    priceMinor: 100000,
    currency: 'TRY',
    baggageKg: 20,
  };
}

function meta(page: number, hasMore: boolean): FlightListMeta {
  return { page, limit: 2, total: 6, totalPages: 3, hasMore, sort: 'price', onlyDirect: false };
}

/** The list after pages 1 and 2 of the default query have loaded. */
function twoPagesLoaded(): FlightListState {
  let state = createInitialState();
  state = flightListReducer(state, { type: 'pageRequested', generation: 0, page: 1 });
  state = flightListReducer(state, {
    type: 'pageLoaded', generation: 0, page: 1, items: [flight('FL001'), flight('FL002')], meta: meta(1, true),
  });
  state = flightListReducer(state, { type: 'pageRequested', generation: 0, page: 2 });
  state = flightListReducer(state, {
    type: 'pageLoaded', generation: 0, page: 2, items: [flight('FL003'), flight('FL004')], meta: meta(2, true),
  });
  return state;
}

describe('flightListReducer', () => {
  it('starts paging from scratch when the filter changes', () => {
    const before = twoPagesLoaded();
    expect(before.loadedPage).toBe(2);
    expect(before.items).toHaveLength(4);

    const after = flightListReducer(before, {
      type: 'queryChanged', query: { sort: 'price', onlyDirect: true }, generation: 1,
    });

    expect(after.query).toEqual({ sort: 'price', onlyDirect: true });
    expect(after.loadedPage).toBe(0);
    expect(after.items).toEqual([]);
    expect(after.total).toBeNull();
    expect(after.pendingPage).toBeNull();
  });

  it('keeps old pages out of the new result', () => {
    let state = flightListReducer(twoPagesLoaded(), {
      type: 'queryChanged', query: { sort: 'duration', onlyDirect: false }, generation: 1,
    });

    // A first page of the old query arrives late. The new list also waits for a page 1,
    // so only the generation tells them apart: the old one must be ignored.
    state = flightListReducer(state, {
      type: 'pageLoaded', generation: 0, page: 1, items: [flight('FL005')], meta: meta(1, true),
    });
    expect(state.items).toEqual([]);

    // The new query's first page is accepted on its own.
    state = flightListReducer(state, { type: 'pageRequested', generation: 1, page: 1 });
    state = flightListReducer(state, {
      type: 'pageLoaded', generation: 1, page: 1, items: [flight('FL006')], meta: meta(1, false),
    });
    expect(state.items.map((f) => f.id)).toEqual(['FL006']);
    expect(state.loadedPage).toBe(1);
  });
});
