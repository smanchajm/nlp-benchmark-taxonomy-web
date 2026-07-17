/**
 * Pure join of the taxonomy tree with pre-computed per-family stats into
 * the treemap view-model. Selection and sorting only — no aggregation
 * (counts and rates are read as computed by scripts/build-data.py).
 */
import type { Stats, TaxonomyNode } from '@/lib/types';

import type { FamilyVM } from './home.types';

export function buildFamilyVMs(taxonomy: TaxonomyNode, stats: Stats): FamilyVM[] {
  const rateByFamily = new Map(stats.byFamily.map((f) => [f.familyId, f.discoverabilityRate]));
  return taxonomy.children
    .filter((family) => family.count > 0)
    .map((family) => ({
      id: family.id,
      label: family.label,
      description: family.description,
      count: family.count,
      discoverabilityRate: rateByFamily.get(family.id) ?? 0,
      leaves: [...family.children]
        .sort((a, b) => b.count - a.count)
        .map((leaf) => ({ id: leaf.id, label: leaf.label, count: leaf.count })),
    }))
    .sort((a, b) => b.count - a.count);
}
