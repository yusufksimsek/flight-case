import { render, screen, userEvent } from '@testing-library/react-native';

import type { FlightListResponse } from '../api/types';
import { makeFlight } from '../testing/fixtures';
import { FlightListScreen } from './FlightListScreen';

/** A fake `fetch` answer: only the parts our API client reads. */
function jsonResponse(status: number, body: unknown) {
  return { ok: status >= 200 && status < 300, status, json: async () => body };
}

const serviceDown = jsonResponse(500, {
  error: { code: 'FLIGHTS_UNAVAILABLE', message: 'Servis şu anda kullanılamıyor.' },
});

const onePage: FlightListResponse = {
  items: [makeFlight('FL001', { airline: 'Anadolu Express', flightNumber: 'AE331' })],
  meta: { page: 1, limit: 8, total: 1, totalPages: 1, hasMore: false, sort: 'price', onlyDirect: false },
};

const fetchMock = jest.fn();

beforeEach(() => {
  fetchMock.mockReset();
  globalThis.fetch = fetchMock;
});

describe('FlightListScreen', () => {
  it('shows the list after "Tekrar dene" when the first request fails', async () => {
    // The service fails once, then works: like the case's /debug/fail-once.
    fetchMock.mockResolvedValueOnce(serviceDown).mockResolvedValueOnce(jsonResponse(200, onePage));
    const user = userEvent.setup();

    await render(<FlightListScreen />);

    expect(await screen.findByText('Uçuşlar yüklenemedi')).toBeOnTheScreen();

    await user.press(screen.getByRole('button', { name: 'Tekrar dene' }));

    expect(await screen.findByText('Anadolu Express')).toBeOnTheScreen();
    expect(screen.getByText('1 uçuş bulundu')).toBeOnTheScreen();
    expect(screen.queryByText('Uçuşlar yüklenemedi')).not.toBeOnTheScreen();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
