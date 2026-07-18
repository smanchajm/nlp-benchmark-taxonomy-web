/** Pure mapping from domain benchmarks to display rows. */
import type { Benchmark, TaxonomyNode } from '@/lib/types';

import { flattenTaxonomy } from '@/lib/taxonomy';

import type { BenchmarkRow } from './explore.types';

/** id → label for every taxonomy node (families and leaves). */
export function buildLabelIndex(taxonomy: TaxonomyNode): ReadonlyMap<string, string> {
  return new Map(flattenTaxonomy(taxonomy).map((node) => [node.id, node.label]));
}

/**
 * The second column shows the family normally, and the leaf when a family
 * is already selected (mirrors the design mock).
 */
export function buildRows(
  benchmarks: readonly Benchmark[],
  familySelected: boolean,
  labels: ReadonlyMap<string, string>,
): BenchmarkRow[] {
  return benchmarks.map((b) => ({
    id: b.id,
    title: b.title,
    colTwo:
      (familySelected
        ? b.leafId === b.familyId
          ? '—'
          : labels.get(b.leafId)
        : labels.get(b.familyId)) ?? '—',
    year: b.year,
    venue: (b.venues[0] ?? '—').toUpperCase(),
    discoverable: b.datasetUrl !== null,
  }));
}
