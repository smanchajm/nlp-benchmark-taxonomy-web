import { describe, expect, it } from 'vitest';

import {
  buildFilterChips,
  CLEAR_ALL_PATCH,
  hasActiveFilters,
  removeChipPatch,
} from './explore-chips';
import { DEFAULT_STATE } from './explore-url';

const labels = {
  taxonomy: new Map([
    ['fam-a', 'NLI'],
    ['leaf-a', 'Classical NLI'],
  ]),
  languages: new Map([['eng', 'English']]),
  domains: new Map([['news', 'News']]),
};

const state = {
  ...DEFAULT_STATE,
  query: ' hate ',
  families: ['fam-a'],
  leaves: ['leaf-a'],
  languages: ['eng'],
  domains: ['news'],
  years: [2024],
  dataset: ['missing' as const],
};

describe('buildFilterChips', () => {
  it('labels one chip per active value', () => {
    expect(buildFilterChips(state, labels).map((c) => c.label)).toEqual([
      'Search: “hate”',
      'Dataset: Not found',
      'Family: NLI',
      'Sub-task: Classical NLI',
      'Language: English',
      'Domain: News',
      'Year: 2024',
    ]);
  });

  it('is empty without filters', () => {
    expect(buildFilterChips(DEFAULT_STATE, labels)).toEqual([]);
  });
});

describe('removeChipPatch', () => {
  it('removes just that value', () => {
    const chips = buildFilterChips({ ...state, years: [2023, 2024] }, labels);
    const year = chips.find((c) => c.label === 'Year: 2024');
    const family = chips.find((c) => c.facet === 'families');
    expect(year && removeChipPatch({ ...state, years: [2023, 2024] }, year)).toEqual({
      years: [2023],
    });
    expect(family && removeChipPatch(state, family)).toEqual({ families: [] });
  });
});

describe('hasActiveFilters / CLEAR_ALL_PATCH', () => {
  it('detects filters and clears them all', () => {
    expect(hasActiveFilters(state)).toBe(true);
    expect(hasActiveFilters({ ...state, ...CLEAR_ALL_PATCH })).toBe(false);
  });
});
