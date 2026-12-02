import { describe, expect, it } from 'vitest';

import { makeBenchmark as bench } from '@/lib/test-fixtures';

import {
  filterBenchmarks,
  nextLoadCount,
  sortBenchmarks,
  takeShown,
  taxonomyPredicate,
  type FilterCriteria,
} from './filter-benchmarks';

const parentOf = new Map([
  ['leaf-a', 'fam-a'],
  ['leaf-b', 'fam-a'],
  ['leaf-c', 'fam-c'],
]);

const data = [
  bench('b1', { datasetUrl: 'https://x', datasetAlive: true, thematicDomain: 'news', languages: ['eng', 'fra'] }),
  bench('b2', { year: 2022, datasetUrl: 'https://dead', datasetAlive: false }),
  bench('b3', { familyId: 'fam-b', leafId: 'fam-b', datasetUrl: 'https://y', datasetAlive: true, languages: ['fra'] }),
  bench('b4', { leafId: 'leaf-b', thematicDomain: 'news', year: 2022 }),
  bench('b5', { familyId: 'fam-c', leafId: 'leaf-c' }),
];

const none: FilterCriteria = {
  families: [],
  leaves: [],
  languages: [],
  domains: [],
  years: [],
  dataset: [],
};

const ids = (criteria: Partial<FilterCriteria>, matches: ReadonlySet<string> | null = null) =>
  filterBenchmarks(data, { ...none, ...criteria }, parentOf, matches).map((b) => b.id);

describe('taxonomyPredicate', () => {
  it('lets a sub-task narrow its own family only', () => {
    const keep = taxonomyPredicate(['fam-a', 'fam-b'], ['leaf-b'], parentOf);
    expect(data.filter(keep).map((b) => b.id)).toEqual(['b3', 'b4']);
  });

  it('adds a sub-task whose family is not selected', () => {
    const keep = taxonomyPredicate(['fam-b'], ['leaf-c'], parentOf);
    expect(data.filter(keep).map((b) => b.id)).toEqual(['b3', 'b5']);
  });
});

describe('filterBenchmarks', () => {
  it('passes everything through without filters', () => {
    expect(ids({})).toHaveLength(5);
  });

  it('ORs the values of one facet', () => {
    expect(ids({ families: ['fam-b', 'fam-c'] })).toEqual(['b3', 'b5']);
    expect(ids({ languages: ['fra'] })).toEqual(['b1', 'b3']);
    expect(ids({ years: [2022] })).toEqual(['b2', 'b4']);
  });

  it('ANDs facets together', () => {
    expect(ids({ domains: ['news'], years: [2022] })).toEqual(['b4']);
    expect(ids({ families: ['fam-a'], dataset: ['findable'] })).toEqual(['b1']);
  });

  it('filters by dataset status, both statuses meaning all', () => {
    expect(ids({ dataset: ['findable'] })).toEqual(['b1', 'b3']);
    expect(ids({ dataset: ['missing'] })).toEqual(['b2', 'b4', 'b5']);
    expect(ids({ dataset: ['findable', 'missing'] })).toHaveLength(5);
  });

  it('intersects with the search matches', () => {
    expect(ids({ families: ['fam-a'] }, new Set(['b2', 'b3']))).toEqual(['b2']);
  });
});

describe('sortBenchmarks', () => {
  const rows = [
    bench('x', { title: 'Beta', year: 2020, familyId: 'f2' }),
    bench('y', { title: 'Alpha', year: 2020, familyId: 'f1' }),
    bench('z', { title: 'Gamma', year: 2024, familyId: 'f1' }),
  ];
  const labels = new Map([
    ['f1', 'Zeta'],
    ['f2', 'Alpha family'],
  ]);
  const order = (sort: Parameters<typeof sortBenchmarks>[1]) =>
    sortBenchmarks(rows, sort, labels).map((b) => b.id);

  it('orders by year with title tie-breaks', () => {
    expect(order('year-desc')).toEqual(['z', 'y', 'x']);
    expect(order('year-asc')).toEqual(['y', 'x', 'z']);
  });

  it('orders by title', () => {
    expect(order('title-asc')).toEqual(['y', 'x', 'z']);
  });

  it('orders by family label, newest first within a family', () => {
    expect(order('family')).toEqual(['x', 'z', 'y']);
  });

  it('does not mutate its input', () => {
    sortBenchmarks(rows, 'title-asc', labels);
    expect(rows.map((b) => b.id)).toEqual(['x', 'y', 'z']);
  });
});

describe('takeShown / nextLoadCount', () => {
  it('slices the first rows', () => {
    expect(takeShown([1, 2, 3], 2)).toEqual([1, 2]);
    expect(takeShown([1, 2, 3], 10)).toEqual([1, 2, 3]);
    expect(takeShown([1, 2, 3], -1)).toEqual([]);
  });

  it('offers the step, what is left, or nothing', () => {
    expect(nextLoadCount(200, 25, 50)).toBe(50);
    expect(nextLoadCount(60, 25, 50)).toBe(35);
    expect(nextLoadCount(25, 25, 50)).toBe(0);
  });
});
