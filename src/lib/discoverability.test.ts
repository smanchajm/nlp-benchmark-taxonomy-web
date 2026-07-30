import { describe, expect, it } from 'vitest';

import { isDarkSurface, rateToColor } from '@/lib/discoverability';

describe('rateToColor', () => {
  it('is light when fully discoverable, dark when not', () => {
    expect(rateToColor(1)).toBe('oklch(0.940 0.06 255)');
    expect(rateToColor(0)).toBe('oklch(0.330 0.06 255)');
  });

  it('is monotone in the rate', () => {
    const lightness = (rate: number): number => Number(rateToColor(rate).slice(6, 11));
    expect(lightness(0.2)).toBeLessThan(lightness(0.8));
  });
});

describe('isDarkSurface', () => {
  it('needs light ink only below ~38% discoverability', () => {
    expect(isDarkSurface(0.3)).toBe(true);
    expect(isDarkSurface(0.38)).toBe(false);
    expect(isDarkSurface(0.9)).toBe(false);
  });
});
