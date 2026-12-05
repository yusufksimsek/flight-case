import { Platform } from 'react-native';

import type { ApiErrorResponse } from './types';

/**
 * The iOS simulator reaches the host machine via localhost, the Android emulator via 10.0.2.2.
 * For a physical device, set EXPO_PUBLIC_API_URL to the machine's LAN IP.
 */
export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ??
  Platform.select({ android: 'http://10.0.2.2:4000', default: 'http://localhost:4000' });

export class ApiError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export async function getJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, { signal });
  } catch (error) {
    if (isAbortError(error)) throw error;
    throw new ApiError('NETWORK_ERROR', 'Sunucuya ulaşılamadı.');
  }

  const body: unknown = await response.json().catch(() => null);

  if (!response.ok) { // 200..299
    const apiError = (body as ApiErrorResponse | null)?.error;
    throw new ApiError(
      apiError?.code ?? 'UNKNOWN_ERROR',
      apiError?.message ?? `İstek başarısız oldu (${response.status}).`,
      response.status,
    );
  }

  return body as T;
}

export function isAbortError(error: unknown): boolean {
  return error instanceof Error && error.name === 'AbortError';
}

/** User-facing error text to show on screen. */
export function toUserMessage(error: unknown): string {
  if (error instanceof ApiError) {
    switch (error.code) {
      case 'NETWORK_ERROR':
        return 'Sunucuya ulaşılamadı. Bağlantını kontrol edip tekrar dene.';
      case 'FLIGHTS_UNAVAILABLE':
        return 'Uçuşlar şu anda yüklenemedi. Lütfen tekrar dene.';
      default:
        return error.message;
    }
  }
  return 'Beklenmeyen bir hata oluştu. Lütfen tekrar dene.';
}
