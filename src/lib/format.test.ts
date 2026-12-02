import { describe, expect, it } from 'vitest';

import { formatIsoDate, formatShare, formatYearRange } from '@/lib/format';

describe('formatShare', () => {
  it('rounds to a whole percentage and clamps', () => {
    expect(formatShare(0.6379)).toBe('64%');
    expect(formatShare(0)).toBe('0%');
    expect(formatShare(1.2)).toBe('100%');
  });
});

describe('formatIsoDate', () => {
  it('prints day, short month and year', () => {
    expect(formatIsoDate('2026-11-29')).toBe('29 Nov 2026');
    expect(formatIsoDate('2026-01-02')).toBe('2 Jan 2026');
  });
});

describe('formatYearRange', () => {
  it('spans the first and last years, or a dash', () => {
    expect(formatYearRange([{ year: 2013 }, { year: 2020 }, { year: 2025 }])).toBe('2013–2025');
    expect(formatYearRange([])).toBe('—');
  });
});
