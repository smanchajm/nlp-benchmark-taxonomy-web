import { describe, expect, it } from 'vitest';

import type { Stats, TaxonomyNode } from '@/lib/types';

import { buildDiscFacets, buildFamilyFacets, buildLeafFacets } from './explore-facets';

const node = (id: string, count: number, children: TaxonomyNode[] = []): TaxonomyNode => ({
  id,
  label: `L-${id}`,
  description: '',
  count,
  children,
});

const taxonomy = node('root', 30, [
  node('fam-a', 10, [node('leaf-a1', 3), node('leaf-a2', 7), node('leaf-a3', 0)]),
  node('fam-b', 20),
  node('fam-empty', 0),
]);

const stats: Stats = {
  totalBenchmarks: 30,
  totalDiscoverable: 21,
  familyCount: 3,
  leafCount: 3,
  byYear: [{ year: 2020, count: 30, cumulative: 30 }],
  byFamily: [
    { familyId: 'fam-a', label: 'L-fam-a', count: 10, discoverableCount: 4, discoverabilityRate: 0.4 },
    { familyId: 'fam-b', label: 'L-fam-b', count: 20, discoverableCount: 17, discoverabilityRate: 0.85 },
  ],
};

describe('buildFamilyFacets', () => {
  it('sorts by count descending and drops empty families', () => {
    expect(buildFamilyFacets(taxonomy).map((f) => f.id)).toEqual(['fam-b', 'fam-a']);
  });
});

describe('buildLeafFacets', () => {
  it('returns the selected family leaves, sorted, non-empty only', () => {
    expect(buildLeafFacets(taxonomy, 'fam-a').map((f) => f.id)).toEqual(['leaf-a2', 'leaf-a1']);
  });

  it('returns [] for leafless families, unknown ids, and no selection', () => {
    expect(buildLeafFacets(taxonomy, 'fam-b')).toEqual([]);
    expect(buildLeafFacets(taxonomy, 'nope')).toEqual([]);
    expect(buildLeafFacets(taxonomy, null)).toEqual([]);
  });
});

describe('buildDiscFacets', () => {
  it('uses global totals without a family', () => {
    expect(buildDiscFacets(stats, null).map((f) => f.count)).toEqual([30, 21, 9]);
  });

  it('scopes to the selected family', () => {
    expect(buildDiscFacets(stats, 'fam-a').map((f) => f.count)).toEqual([10, 4, 6]);
  });

  it('falls back to global totals for an unknown family', () => {
    expect(buildDiscFacets(stats, 'nope').map((f) => f.count)).toEqual([30, 21, 9]);
  });
});
