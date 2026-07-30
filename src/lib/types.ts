import { z } from 'zod';

/**
 * Domain schemas — the single source for runtime validation (data-access.ts)
 * and static types. Types are inferred from the schemas; never hand-write
 * a parallel interface.
 */

export const VenueTypeSchema = z.enum(['acl_venue', 'acl_journal', 'non_acl_venue']);
export type VenueType = z.infer<typeof VenueTypeSchema>;

export const BenchmarkSchema = z.object({
  /** Stable identifier (ACL Anthology bibkey). */
  id: z.string().min(1),
  title: z.string().min(1),
  year: z.number().int(),
  authors: z.array(z.string()),
  venues: z.array(z.string()),
  venueType: VenueTypeSchema,
  /** ISO 639-3 codes; `und` = undetermined. */
  languages: z.array(z.string()),
  /** Top-level taxonomy family this benchmark belongs to (`other` if unassigned). */
  familyId: z.string().min(1),
  /** Deepest taxonomy node; equals familyId when the family has no children. */
  leafId: z.string().min(1),
  /** Paraphrase of the classification task (what is being decided). */
  taskDescription: z.string().nullable(),
  /** Paraphrase of the text domain the benchmark draws from. */
  domainDescription: z.string().nullable(),
  /** Curated application-domain grouping; the facet dimension. */
  thematicDomain: z.string().min(1),
  /** Fine-grained domain label (long tail); free text, for search only. */
  domain: z.string().nullable(),
  citedBy: z.number().int().nonnegative().nullable(),
  url: z.string().nullable(),
  pdfUrl: z.string().nullable(),
  datasetUrl: z.string().nullable(),
  codeUrl: z.string().nullable(),
});
export type Benchmark = z.infer<typeof BenchmarkSchema>;

/** Shape of `src/data/benchmarks.json`. */
export const BenchmarkListSchema = z.array(BenchmarkSchema);

/**
 * Shape of `src/data/taxonomy.json` — the root node; families are
 * `root.children`, leaves are at depth 2 (leafless families act as their
 * own leaf). Counts are aggregated at build time, never in the browser.
 */
export const TaxonomyNodeSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  /** Discriminant description: what belongs here vs. neighboring nodes. */
  description: z.string(),
  /** Benchmarks attached to this node or any descendant. */
  count: z.number().int().nonnegative(),
  get children() {
    return z.array(TaxonomyNodeSchema);
  },
});
export type TaxonomyNode = z.infer<typeof TaxonomyNodeSchema>;

export const YearCountSchema = z.object({
  year: z.number().int(),
  count: z.number().int().nonnegative(),
  cumulative: z.number().int().nonnegative(),
});
export type YearCount = z.infer<typeof YearCountSchema>;

/** Pre-computed counts keyed by facet id (domain code, language code). */
export const CountsByIdSchema = z.record(z.string(), z.number().int().nonnegative());
export type CountsById = z.infer<typeof CountsByIdSchema>;

export const FamilyStatsSchema = z.object({
  familyId: z.string().min(1),
  label: z.string().min(1),
  count: z.number().int().nonnegative(),
  /** Number of the family's benchmarks with a dataset URL. */
  discoverableCount: z.number().int().nonnegative(),
  /** Share of the family's benchmarks with a dataset URL, in [0, 1]. */
  discoverabilityRate: z.number().min(0).max(1),
  /** Family-scoped facet counts, so the browser never derives them. */
  byThematicDomain: CountsByIdSchema,
  /** A benchmark may list several languages, so these sum above `count`. */
  byLanguage: CountsByIdSchema,
});
export type FamilyStats = z.infer<typeof FamilyStatsSchema>;

/** A globally available facet value with its display label and total. */
export const FacetStatsSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  count: z.number().int().nonnegative(),
});
export type FacetStats = z.infer<typeof FacetStatsSchema>;

/** Shape of `src/data/stats.json` — all aggregates are pre-computed in Python. */
export const StatsSchema = z.object({
  totalBenchmarks: z.number().int().positive(),
  /** Benchmarks with a dataset URL, across all families. */
  totalDiscoverable: z.number().int().nonnegative(),
  familyCount: z.number().int().positive(),
  leafCount: z.number().int().positive(),
  /** Contiguous year range; years without benchmarks appear with count 0. */
  byYear: z.array(YearCountSchema),
  /** Ordered by count, descending. */
  byFamily: z.array(FamilyStatsSchema),
  /** Application domains (curated grouping), ordered by count descending. */
  byThematicDomain: z.array(FacetStatsSchema),
  /** ISO 639-3 languages with French labels, ordered by count descending. */
  byLanguage: z.array(FacetStatsSchema),
});
export type Stats = z.infer<typeof StatsSchema>;
