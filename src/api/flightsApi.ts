import { getJson } from './client';
import type { FlightDetailResponse, FlightListQuery, FlightListResponse } from './types';

export const DEFAULT_PAGE_SIZE = 8;

export function buildFlightsQuery(query: FlightListQuery): string { 
  const params: [string, string][] = [
    ['page', String(query.page ?? 1)],
    ['limit', String(query.limit ?? DEFAULT_PAGE_SIZE)],
    ['sort', query.sort ?? 'price'],
    ['onlyDirect', String(query.onlyDirect ?? false)],
  ];
  return params.map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&'); // returns testable ready address
}

export function fetchFlights(query: FlightListQuery, signal?: AbortSignal): Promise<FlightListResponse> {
  return getJson<FlightListResponse>(`/flights?${buildFlightsQuery(query)}`, signal);
}

export function fetchFlightDetail(id: string, signal?: AbortSignal): Promise<FlightDetailResponse> {
  return getJson<FlightDetailResponse>(`/flights/${encodeURIComponent(id)}`, signal);
}
