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
  /** Findable (reachable) dataset link, or null. */
  datasetUrl: string | null;
}

/** A labelled outbound link; href is null when only the fact is known. */
export interface DetailLink {
  label: string;
  href: string | null;
}

/** Everything the expanded row shows for one benchmark. */
export interface BenchmarkDetails {
  family: string;
  /** Sub-task label, or null for a family without sub-tasks. */
  subtask: string | null;
  /** What the benchmark asks a model to decide (taskDescription). */
  judgment: string | null;
  languages: string;
  domain: string;
  /** Full venue name with year and track. */
  venue: string;
  /** Paper, findable dataset and code links, in that order, when present. */
  links: DetailLink[];
  /** A dataset link from the paper that no longer answered when checked. */
  deadDataset: { href: string; checkedOn: string } | null;
  /** Dataset hubs listing the benchmark. */
  hubs: DetailLink[];
  /** Evaluation suites that include it. */
  suites: string[];
  /** Plain-text reference for "Copy citation". */
  citation: string;
  bibtexUrl: string;
}
