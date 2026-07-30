import { describe, expect, it } from 'vitest';

import type { Stats, TaxonomyNode } from '@/lib/types';

import {
  buildDiscFacets,
  buildDomainFacets,
  buildFamilyFacets,
  buildLanguageFacets,
  buildLeafFacets,
} from './explore-facets';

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
    {
      familyId: 'fam-a',
      label: 'L-fam-a',
      count: 10,
      discoverableCount: 4,
      discoverabilityRate: 0.4,
      byThematicDomain: { news: 6, legal: 4 },
      byLanguage: { eng: 8, fra: 3 },
    },
    {
      familyId: 'fam-b',
      label: 'L-fam-b',
      count: 20,
      discoverableCount: 17,
      discoverabilityRate: 0.85,
      byThematicDomain: { general: 20 },
      byLanguage: { eng: 20 },
    },
  ],
  byThematicDomain: [
    { id: 'general', label: 'généraliste', count: 20 },
    { id: 'news', label: 'presse', count: 6 },
    { id: 'legal', label: 'juridique', count: 4 },
  ],
  byLanguage: [
    { id: 'eng', label: 'anglais', count: 28 },
    { id: 'fra', label: 'français', count: 3 },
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

describe('buildDomainFacets', () => {
  it('uses global counts without a family', () => {
    expect(buildDomainFacets(stats, null, null)).toEqual(stats.byThematicDomain);
  });

  it('scopes to the family and drops absent domains', () => {
    expect(buildDomainFacets(stats, 'fam-a', null)).toEqual([
      { id: 'news', label: 'presse', count: 6 },
      { id: 'legal', label: 'juridique', count: 4 },
    ]);
  });

  it('keeps the selected value visible even at zero', () => {
    const facets = buildDomainFacets(stats, 'fam-b', 'news');
    expect(facets.map((f) => [f.id, f.count])).toEqual([
      ['general', 20],
      ['news', 0],
    ]);
  });
});

describe('buildLanguageFacets', () => {
  it('scopes counts to the selected family', () => {
    expect(buildLanguageFacets(stats, 'fam-a', null)).toEqual([
      { id: 'eng', label: 'anglais', count: 8 },
      { id: 'fra', label: 'français', count: 3 },
    ]);
  });

  it('falls back to global counts for an unknown family', () => {
    expect(buildLanguageFacets(stats, 'nope', null)).toEqual(stats.byLanguage);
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
