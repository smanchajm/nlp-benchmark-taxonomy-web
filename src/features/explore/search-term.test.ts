import { describe, expect, it } from 'vitest';

import { normalizeSearchTerm } from './search-term';

describe('normalizeSearchTerm', () => {
  it('lower-cases', () => {
    expect(normalizeSearchTerm('Sentiment')).toBe('sentiment');
  });

  it('strips diacritics so accented and unaccented forms collide', () => {
    expect(normalizeSearchTerm('annotés')).toBe('annotes');
    expect(normalizeSearchTerm('ANNOTES')).toBe(normalizeSearchTerm('annotés'));
    expect(normalizeSearchTerm('idéologique')).toBe('ideologique');
    expect(normalizeSearchTerm('français')).toBe('francais');
  });

  it('leaves plain ascii and empty strings untouched', () => {
    expect(normalizeSearchTerm('tweet')).toBe('tweet');
    expect(normalizeSearchTerm('')).toBe('');
  });
});
