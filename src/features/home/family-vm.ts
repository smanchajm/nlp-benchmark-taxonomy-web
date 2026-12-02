/**
 * Pure join of the taxonomy tree with pre-computed per-family stats into
 * the treemap view-model. Selection and sorting only — no aggregation
 * (counts and rates are read as computed by scripts/build-data.py).
 */
import { UNASSIGNED_FAMILY_ID } from '@/lib/taxonomy';
import type { Stats, TaxonomyNode } from '@/lib/types';

import type { FamilyVM } from './home.types';

/**
 * Named task families with at least one benchmark, largest first. The
 * Unassigned bucket is left out: it is not a task family, and the home
 * page links to it separately.
 */
export function buildFamilyVMs(taxonomy: TaxonomyNode, stats: Stats): FamilyVM[] {
  const rateByFamily = new Map(stats.byFamily.map((f) => [f.familyId, f.discoverabilityRate]));
  return taxonomy.children
    .filter((family) => family.count > 0 && family.id !== UNASSIGNED_FAMILY_ID)
    .map((family) => ({
      id: family.id,
      label: family.label,
      description: family.description,
      count: family.count,
      discoverabilityRate: rateByFamily.get(family.id) ?? 0,
      leaves: [...family.children]
        .filter((leaf) => leaf.count > 0)
        .sort((a, b) => b.count - a.count)
        .map((leaf) => ({ id: leaf.id, label: leaf.label, count: leaf.count })),
    }))
    .sort((a, b) => b.count - a.count);
}

/** Explore page link for a family, or one of its sub-tasks. */
export function familyExploreHref(familyId: string, leafId?: string): string {
  const params = new URLSearchParams({ family: familyId });
  if (leafId !== undefined) params.set('leaf', leafId);
  return `/explore?${params.toString()}`;
}
