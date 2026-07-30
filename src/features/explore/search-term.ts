/**
 * Term normalization shared by indexing and querying. The indexed text
 * mixes French and English, so terms are lower-cased and stripped of
 * diacritics: typing "annotes" must find "annotés".
 */
export function normalizeSearchTerm(term: string): string {
  return term
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
}
