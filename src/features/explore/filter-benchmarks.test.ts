import { describe, expect, it } from 'vitest';

import type { Benchmark } from '@/lib/types';

import { filterBenchmarks, paginate } from './filter-benchmarks';

const bench = (id: string, over: Partial<Benchmark> = {}): Benchmark => ({
  id,
  title: `T-${id}`,
  year: 2020,
  authors: [],
  venues: ['acl'],
  venueType: 'acl_venue',
  languages: ['eng'],
  familyId: 'fam-a',
  leafId: 'leaf-a',
  taskDescription: null,
  domainDescription: null,
  thematicDomain: 'general',
  domain: null,
  citedBy: null,
  url: null,
  pdfUrl: null,
  datasetUrl: null,
  codeUrl: null,
  ...over,
});

const data = [
  bench('b1', { datasetUrl: 'https://x', thematicDomain: 'news', languages: ['eng', 'fra'] }),
  bench('b2'),
  bench('b3', { familyId: 'fam-b', leafId: 'fam-b', datasetUrl: 'https://y', languages: ['fra'] }),
  bench('b4', { leafId: 'leaf-b', thematicDomain: 'news' }),
];

const noFilter = {
  familyId: null,
  leafId: null,
  domainId: null,
  langId: null,
  disc: 'all',
} as const;

describe('filterBenchmarks', () => {
  it('passes everything through without filters', () => {
    expect(filterBenchmarks(data, noFilter, null)).toHaveLength(4);
  });

  it('filters by family, leaf, and discoverability', () => {
    expect(filterBenchmarks(data, { ...noFilter, familyId: 'fam-a' }, null).map((b) => b.id)).toEqual(
      ['b1', 'b2', 'b4'],
    );
    expect(filterBenchmarks(data, { ...noFilter, leafId: 'leaf-b' }, null).map((b) => b.id)).toEqual(
      ['b4'],
    );
    expect(filterBenchmarks(data, { ...noFilter, disc: 'yes' }, null).map((b) => b.id)).toEqual([
      'b1',
      'b3',
    ]);
    expect(filterBenchmarks(data, { ...noFilter, disc: 'no' }, null).map((b) => b.id)).toEqual([
      'b2',
      'b4',
    ]);
  });

  it('filters by application domain', () => {
    expect(
      filterBenchmarks(data, { ...noFilter, domainId: 'news' }, null).map((b) => b.id),
    ).toEqual(['b1', 'b4']);
  });

  it('matches a benchmark listing the language among several', () => {
    expect(filterBenchmarks(data, { ...noFilter, langId: 'fra' }, null).map((b) => b.id)).toEqual([
      'b1',
      'b3',
    ]);
    expect(filterBenchmarks(data, { ...noFilter, langId: 'eng' }, null).map((b) => b.id)).toEqual([
      'b1',
      'b2',
      'b4',
    ]);
  });

  it('combines domain and language as an intersection', () => {
    expect(
      filterBenchmarks(data, { ...noFilter, domainId: 'news', langId: 'fra' }, null).map(
        (b) => b.id,
      ),
    ).toEqual(['b1']);
  });

  it('intersects with the search match set', () => {
    const matches = new Set(['b2', 'b3']);
    expect(
      filterBenchmarks(data, { ...noFilter, familyId: 'fam-a' }, matches).map((b) => b.id),
    ).toEqual(['b2']);
  });
});

describe('paginate', () => {
  const items = Array.from({ length: 60 }, (_, i) => i);

  it('slices a middle page with 1-based bounds', () => {
    const page = paginate(items, 1, 25);
    expect(page.items[0]).toBe(25);
    expect(page).toMatchObject({ pageIndex: 1, pageCount: 3, from: 26, to: 50 });
  });

  it('clamps an out-of-range page index', () => {
    const page = paginate(items, 99, 25);
    expect(page.pageIndex).toBe(2);
    expect(page.items).toHaveLength(10);
  });

  it('handles an empty list', () => {
    expect(paginate([], 0, 25)).toMatchObject({ pageCount: 1, from: 0, to: 0, items: [] });
  });
});
