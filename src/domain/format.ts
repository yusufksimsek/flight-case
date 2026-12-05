/**
 * Display formatters. They don't depend on Intl or the device time zone, so the same
 * data produces the same text on every device.
 */

/** Turkey has been on permanent UTC+3 since 2016; no daylight saving time. */
const ISTANBUL_OFFSET_MINUTES = 180;

/** Converts an ISO timestamp to Europe/Istanbul wall-clock time (ignores the device time zone). */
function istanbulClock(iso: string): Date {
  // On this Date, the UTC getters return Istanbul local time.
  return new Date(Date.parse(iso) + ISTANBUL_OFFSET_MINUTES * 60_000);
}

const pad = (n: number) => String(n).padStart(2, '0');

/** "06:15" */
export function formatTime(iso: string): string {
  const d = istanbulClock(iso);
  return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
}

/** How many calendar days after departure the arrival is (Istanbul time). 1 for FL024. */
export function dayDifference(fromIso: string, toIso: string): number {
  const dayIndex = (iso: string) => Math.floor(istanbulClock(iso).getTime() / 86_400_000);
  return dayIndex(toIso) - dayIndex(fromIso);
}

/** 70 → "1 sa 10 dk", 45 → "45 dk", 120 → "2 sa" */
export function formatDuration(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes} dk`;
  if (minutes === 0) return `${hours} sa`;
  return `${hours} sa ${minutes} dk`;
}

/** Minor units (kuruş) → "3.550,00 TL" */
export function formatPrice(priceMinor: number): string {
  const lira = Math.floor(priceMinor / 100);
  const kurus = priceMinor % 100;
  const grouped = String(lira).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${grouped},${pad(kurus)} TL`;
}

export function formatStops(stops: number): string {
  return stops === 0 ? 'Direkt' : `${stops} aktarmalı`;
}

const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const WEEKDAYS = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];

/** "15 Ekim 2026 Perşembe" (Istanbul calendar day) */
export function formatDate(iso: string): string {
  const d = istanbulClock(iso);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()} ${WEEKDAYS[d.getUTCDay()]}`;
}

/** 0 and null mean different things: no baggage included vs. no information. */
export function formatBaggage(baggageKg: number | null): string {
  if (baggageKg === null) return 'Bagaj bilgisi yok';
  if (baggageKg === 0) return 'Bagaj dahil değil';
  return `${baggageKg} kg bagaj dahil`;
}
