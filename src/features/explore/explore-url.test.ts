import { describe, expect, it } from 'vitest';

import type { ExploreFilters } from './explore.types';
import { DEFAULT_FILTERS, parseExploreParams, serializeExploreParams } from './explore-url';

describe('parseExploreParams', () => {
  it('returns defaults for an empty search string', () => {
    expect(parseExploreParams('')).toEqual(DEFAULT_FILTERS);
  });

  it('reads every parameter', () => {
    expect(
      parseExploreParams(
        '?family=node_0001&leaf=node_0026&domain=news&lang=fra&disc=no&q=tweet&page=3',
      ),
    ).toEqual({
      familyId: 'node_0001',
      leafId: 'node_0026',
      domainId: 'news',
      langId: 'fra',
      disc: 'no',
      query: 'tweet',
      sort: 'year-desc',
      page: 2,
    });
  });

  it('reads a non-default sort and rejects an unknown one', () => {
    expect(parseExploreParams('?sort=year-asc').sort).toBe('year-asc');
    expect(parseExploreParams('?sort=banana').sort).toBe('year-desc');
  });

  it('falls back on invalid disc and page values', () => {
    const parsed = parseExploreParams('?disc=maybe&page=zero');
    expect(parsed.disc).toBe('all');
    expect(parsed.page).toBe(0);
  });
});

describe('serializeExploreParams', () => {
  it('serializes defaults to an empty string', () => {
    expect(serializeExploreParams(DEFAULT_FILTERS)).toBe('');
  });

  it('round-trips a full state', () => {
    const filters: ExploreFilters = {
      familyId: 'other',
      leafId: null,
      domainId: 'biomedical',
      langId: 'eng',
      disc: 'yes',
      query: 'hate speech',
      sort: 'year-asc',
      page: 4,
    };
    expect(parseExploreParams(`?${serializeExploreParams(filters)}`)).toEqual(filters);
  });

  it('keeps the default sort out of the URL', () => {
    expect(serializeExploreParams({ ...DEFAULT_FILTERS, sort: 'year-desc' })).toBe('');
    expect(serializeExploreParams({ ...DEFAULT_FILTERS, sort: 'year-asc' })).toBe('sort=year-asc');
  });

  it('uses 1-based page numbers in the URL', () => {
    expect(serializeExploreParams({ ...DEFAULT_FILTERS, page: 1 })).toBe('page=2');
  });
});
