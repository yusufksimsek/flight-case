import type { FlightDto } from '../api/types';

/** A valid flight for tests; pass only the fields a test cares about. */
export function makeFlight(id: string, overrides: Partial<FlightDto> = {}): FlightDto {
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
    ...overrides,
  };
}
