import { describe, expect, it } from 'vitest';

import type { FamilyVM } from './home.types';
import { computeTreemapLayout } from './treemap-layout';

const vm = (id: string, count: number): FamilyVM => ({
  id,
  label: `L-${id}`,
  description: '',
  count,
  discoverabilityRate: 0.5,
  leaves: [],
});

const families = [vm('a', 500), vm('b', 300), vm('c', 150), vm('d', 50)];

describe('computeTreemapLayout', () => {
  it('returns one block per family', () => {
    const blocks = computeTreemapLayout(families);
    expect(blocks.map((b) => b.id).sort()).toEqual(['a', 'b', 'c', 'd']);
  });

  it('tiles the unit square exactly', () => {
    const blocks = computeTreemapLayout(families);
    const total = blocks.reduce((sum, b) => sum + b.rect.width * b.rect.height, 0);
    expect(total).toBeCloseTo(1, 6);
    for (const b of blocks) {
      expect(b.rect.x).toBeGreaterThanOrEqual(0);
      expect(b.rect.y).toBeGreaterThanOrEqual(0);
      expect(b.rect.x + b.rect.width).toBeLessThanOrEqual(1 + 1e-9);
      expect(b.rect.y + b.rect.height).toBeLessThanOrEqual(1 + 1e-9);
    }
  });

  it('makes block area proportional to count', () => {
    const blocks = computeTreemapLayout(families);
    const totalCount = families.reduce((s, f) => s + f.count, 0);
    for (const b of blocks) {
      expect(b.rect.width * b.rect.height).toBeCloseTo(b.count / totalCount, 6);
    }
  });

  it('does not overlap blocks', () => {
    const blocks = computeTreemapLayout(families);
    for (let i = 0; i < blocks.length; i++) {
      for (let j = i + 1; j < blocks.length; j++) {
        const a = blocks[i]!.rect;
        const b = blocks[j]!.rect;
        const overlapX = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
        const overlapY = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
        const overlapArea = Math.max(0, overlapX) * Math.max(0, overlapY);
        expect(overlapArea).toBeLessThan(1e-9);
      }
    }
  });

  it('returns [] for no families', () => {
    expect(computeTreemapLayout([])).toEqual([]);
  });
});
