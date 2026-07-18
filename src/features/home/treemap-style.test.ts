import { describe, expect, it } from 'vitest';

import type { LeafVM } from './home.types';
import { approxBlockAreaPx, blockTypography, visibleLeaves } from './treemap-style';

describe('visibleLeaves', () => {
  const leaves: LeafVM[] = [
    { id: 'l1', label: 'One', count: 30 },
    { id: 'l2', label: 'Two', count: 20 },
    { id: 'l3', label: 'Three', count: 10 },
  ];

  it('hides leaves in narrow blocks', () => {
    expect(visibleLeaves(leaves, 0.08, 400)).toEqual([]);
  });

  it('shows all leaves when they fit', () => {
    // fit = floor((200 - 62) / 17.5) = 7 ≥ 3
    expect(visibleLeaves(leaves, 0.3, 200)).toEqual(leaves);
  });

  it('truncates when only some fit', () => {
    // fit = floor((100 - 62) / 17.5) = 2
    expect(visibleLeaves(leaves, 0.3, 100)).toEqual(leaves.slice(0, 2));
  });

  it('shows nothing when fewer than two fit', () => {
    // fit = floor((80 - 62) / 17.5) = 1
    expect(visibleLeaves(leaves, 0.3, 80)).toEqual([]);
  });
});

describe('blockTypography', () => {
  it('scales padding and type with area', () => {
    expect(blockTypography(10_000)).toEqual({ padding: '10px 13px', fontSize: '15px' });
    expect(blockTypography(2_400)).toEqual({ padding: '4px 7px', fontSize: '12.5px' });
    expect(blockTypography(500)).toEqual({ padding: '4px 7px', fontSize: '9.5px' });
  });
});

describe('approxBlockAreaPx', () => {
  it('matches the design constant for the full area', () => {
    expect(approxBlockAreaPx(1, 1)).toBe(1200 * 530);
  });
});
