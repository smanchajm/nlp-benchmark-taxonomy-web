/** View-model types for the explore feature. */

/** Dataset facet values: a findable dataset, or none found. */
export type DatasetStatus = 'findable' | 'missing';

/** Result ordering. Newest first is the default an inventory reads best in. */
export type SortOrder = 'year-desc' | 'year-asc' | 'title-asc' | 'family';

/**
 * The whole explore state. The URL query string is its single source of
 * truth (AGENTS rule 4); React derives this shape from it and never keeps
 * a parallel copy. Every facet is a multi-select: values OR within a
 * facet, facets AND together.
 */
export interface ExploreState {
  query: string;
  /** Taxonomy family ids. */
  families: string[];
  /** Sub-task (leaf) ids; they narrow their own family (see filter-benchmarks). */
  leaves: string[];
  /** ISO 639-3 codes. */
  languages: string[];
  /** Curated application-domain codes (thematicDomain). */
  domains: string[];
  years: number[];
  dataset: DatasetStatus[];
  sort: SortOrder;
  /** How many rows are loaded ("Load 50 more"). */
  shown: number;
  /** Benchmark id of the expanded row, if any. */
  open: string | null;
}

/** The facet dimensions that hold a list of selected values. */
export type FacetKey = 'families' | 'leaves' | 'languages' | 'domains' | 'years' | 'dataset';

export interface Facet {
  id: string;
  label: string;
  count: number;
}

/** A family facet with its sub-tasks (empty for leafless families). */
export interface FamilyFacet extends Facet {
  leaves: Facet[];
}

/** One display row of the results table. */
export interface BenchmarkRow {
  id: string;
  title: string;
  family: string;
  year: number;
  venue: string;
  /** Reachable dataset link, or null when none was found. */
  datasetUrl: string | null;
}
