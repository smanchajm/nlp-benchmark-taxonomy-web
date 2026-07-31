/** View-model types for the explore feature. */

export type DiscFilter = 'all' | 'yes' | 'no';

/** Result ordering. Newest first is the default an inventory reads best in. */
export type SortOrder = 'year-desc' | 'year-asc';

/**
 * The whole explore state. The URL query string is its single source of
 * truth (AGENTS rule 4); React derives this shape from it and never keeps
 * a parallel copy. `page` is 0-based internally, 1-based in the URL.
 */
export interface ExploreFilters {
  familyId: string | null;
  leafId: string | null;
  /** Curated application domain (thematicDomain code). */
  domainId: string | null;
  /** ISO 639-3 code; matches benchmarks listing that language. */
  langId: string | null;
  disc: DiscFilter;
  query: string;
  sort: SortOrder;
  page: number;
}

export interface Facet {
  id: string;
  label: string;
  count: number;
}

/** One display row of the results table. */
export interface BenchmarkRow {
  id: string;
  title: string;
  /** Family label normally; leaf label when a family is selected. */
  colTwo: string;
  year: number;
  venue: string;
  /** Reachable dataset link, or null when the paper points nowhere. */
  datasetUrl: string | null;
}
