/** Pure mapping from domain benchmarks to display rows. */
import { findableDatasetUrl } from '@/lib/discoverability';
import type { Benchmark, TaxonomyNode } from '@/lib/types';

import { flattenTaxonomy } from '@/lib/taxonomy';

import type { BenchmarkRow } from './explore.types';

/** id → label for every taxonomy node (families and sub-tasks). */
export function buildLabelIndex(taxonomy: TaxonomyNode): ReadonlyMap<string, string> {
  return new Map(flattenTaxonomy(taxonomy).map((node) => [node.id, node.label]));
}

export function buildRows(
  benchmarks: readonly Benchmark[],
  labels: ReadonlyMap<string, string>,
): BenchmarkRow[] {
  return benchmarks.map((b) => ({
    id: b.id,
    title: b.title,
    family: labels.get(b.familyId) ?? '—',
    year: b.year,
    venue: b.venue,
    datasetUrl: findableDatasetUrl(b),
  }));
}
