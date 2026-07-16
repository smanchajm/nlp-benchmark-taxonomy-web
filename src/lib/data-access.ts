/**
 * The single door to the build-time data. Every module that needs the
 * benchmark list, the taxonomy tree, or pre-computed stats goes through
 * these functions — no other module imports `src/data/*.json` directly.
 *
 * Each file is Zod-validated once, then memoized. A validation failure is
 * a build-time defect in `scripts/build-data.py`, so it throws loudly.
 */
import benchmarksJson from '@/data/benchmarks.json';
import statsJson from '@/data/stats.json';
import taxonomyJson from '@/data/taxonomy.json';
import {
  BenchmarkListSchema,
  StatsSchema,
  TaxonomyNodeSchema,
  type Benchmark,
  type Stats,
  type TaxonomyNode,
} from '@/lib/types';

let benchmarks: readonly Benchmark[] | undefined;
let taxonomy: TaxonomyNode | undefined;
let stats: Stats | undefined;

export function getBenchmarks(): readonly Benchmark[] {
  benchmarks ??= BenchmarkListSchema.parse(benchmarksJson);
  return benchmarks;
}

/** Root of the taxonomy tree; families are `root.children`. */
export function getTaxonomy(): TaxonomyNode {
  taxonomy ??= TaxonomyNodeSchema.parse(taxonomyJson);
  return taxonomy;
}

export function getStats(): Stats {
  stats ??= StatsSchema.parse(statsJson);
  return stats;
}
