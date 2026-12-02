import { describe, expect, it } from 'vitest';

import { blockPadding, labelFits } from './treemap-style';

describe('labelFits', () => {
  it('needs at least 100 × 90 px', () => {
    expect(labelFits(100, 90)).toBe(true);
    expect(labelFits(224, 204)).toBe(true);
    expect(labelFits(99, 200)).toBe(false);
    expect(labelFits(126, 76)).toBe(false);
  });
});

describe('blockPadding', () => {
  it('is roomier when the name is shown', () => {
    expect(blockPadding(true)).toBe('12px 14px');
    expect(blockPadding(false)).toBe('8px');
  });
});
