/** Pure display formatting shared across features. */

/** A share in [0, 1] as a whole percentage: 0.6379 → "64%". */
export function formatShare(share: number): string {
  return `${Math.round(Math.min(1, Math.max(0, share)) * 100)}%`;
}

/** An ISO date (YYYY-MM-DD) as "29 Nov 2026", independent of the reader's time zone. */
export function formatIsoDate(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number);
  if (year === undefined || month === undefined || day === undefined) return iso;
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(year, month - 1, day)));
}

/** "2013–2025" from the first and last entries of a year series. */
export function formatYearRange(years: readonly { year: number }[]): string {
  const first = years.at(0)?.year;
  const last = years.at(-1)?.year;
  return first !== undefined && last !== undefined ? `${first}–${last}` : '—';
}
