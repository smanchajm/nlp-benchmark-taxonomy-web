import { describe, expect, it } from 'vitest';

import { discoverabilityColor, findableDatasetUrl } from '@/lib/discoverability';

const lightness = (share: number): number =>
  Number(/^oklch\(([\d.]+)/.exec(discoverabilityColor(share).bg)?.[1]);

describe('discoverabilityColor', () => {
  it('is pale when every dataset is findable, deep when none is', () => {
    expect(discoverabilityColor(1).bg).toBe('oklch(0.950 0.030 270)');
    expect(discoverabilityColor(0).bg).toBe('oklch(0.370 0.180 270)');
  });

  it('gets darker as the findable share drops', () => {
    expect(lightness(0.2)).toBeLessThan(lightness(0.8));
  });

  it('clamps shares outside [0, 1]', () => {
    expect(discoverabilityColor(1.4)).toEqual(discoverabilityColor(1));
    expect(discoverabilityColor(-0.3)).toEqual(discoverabilityColor(0));
  });

  it('switches to white text on the deep end of the ramp', () => {
    expect(discoverabilityColor(0.9).fg).toBe('#111111');
    expect(discoverabilityColor(0.3).fg).toBe('#FFFFFF');
    expect(discoverabilityColor(0.38).fg).toBe('#111111');
  });
});

describe('findableDatasetUrl', () => {
  it('returns the link only when it answered', () => {
    expect(findableDatasetUrl({ datasetUrl: 'https://x', datasetAlive: true })).toBe('https://x');
    expect(findableDatasetUrl({ datasetUrl: 'https://x', datasetAlive: false })).toBeNull();
    expect(findableDatasetUrl({ datasetUrl: null, datasetAlive: null })).toBeNull();
  });
});
