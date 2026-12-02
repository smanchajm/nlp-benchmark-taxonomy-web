import { describe, expect, it } from 'vitest';

import {
  DEFAULT_STATE,
  INITIAL_SHOWN,
  parseExploreParams,
  serializeExploreParams,
  toggleValue,
} from './explore-url';

describe('parseExploreParams', () => {
  it('returns the default state for an empty query string', () => {
    expect(parseExploreParams('')).toEqual(DEFAULT_STATE);
  });

  it('reads comma lists, dropping blanks and duplicates', () => {
    const state = parseExploreParams('?family=a,b,,a&lang=eng&year=2024,x,2023');
    expect(state.families).toEqual(['a', 'b']);
    expect(state.languages).toEqual(['eng']);
    expect(state.years).toEqual([2024, 2023]);
  });

  it('keeps a single legacy family link working', () => {
    expect(parseExploreParams('?family=node_0006').families).toEqual(['node_0006']);
  });

  it('reads the dataset facet, and the legacy disc parameter', () => {
    expect(parseExploreParams('?dataset=missing,bogus').dataset).toEqual(['missing']);
    expect(parseExploreParams('?disc=yes').dataset).toEqual(['findable']);
    expect(parseExploreParams('?disc=no').dataset).toEqual(['missing']);
  });

  it('falls back on unknown sorts and too-small row counts', () => {
    expect(parseExploreParams('?sort=nope').sort).toBe('year-desc');
    expect(parseExploreParams('?sort=family').sort).toBe('family');
    expect(parseExploreParams('?n=10').shown).toBe(INITIAL_SHOWN);
    expect(parseExploreParams('?n=75').shown).toBe(75);
    expect(parseExploreParams('?n=abc').shown).toBe(INITIAL_SHOWN);
  });

  it('reads the open row', () => {
    expect(parseExploreParams('?open=smith-2020-x').open).toBe('smith-2020-x');
    expect(parseExploreParams('?open=').open).toBeNull();
  });
});

describe('serializeExploreParams', () => {
  it('omits defaults', () => {
    expect(serializeExploreParams(DEFAULT_STATE)).toBe('');
  });

  it('round-trips a full state with readable commas', () => {
    const state = {
      ...DEFAULT_STATE,
      query: 'hate speech',
      families: ['a', 'b'],
      leaves: ['x'],
      languages: ['eng', 'fra'],
      domains: ['news'],
      years: [2024, 2025],
      dataset: ['findable' as const],
      sort: 'title-asc' as const,
      shown: 75,
      open: 'id-1',
    };
    const qs = serializeExploreParams(state);
    expect(qs).toContain('family=a,b');
    expect(parseExploreParams(`?${qs}`)).toEqual(state);
  });
});

describe('toggleValue', () => {
  it('adds a missing value and removes a present one', () => {
    expect(toggleValue(['a'], 'b')).toEqual(['a', 'b']);
    expect(toggleValue(['a', 'b'], 'a')).toEqual(['b']);
  });
});
