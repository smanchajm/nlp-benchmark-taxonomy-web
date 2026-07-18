/**
 * Pure builders for the facet lists. All counts are read from the
 * pre-computed taxonomy/stats aggregates — nothing is counted here.
 */
import type { Stats, TaxonomyNode } from '@/lib/types';

import type { DiscFilter, Facet } from './explore.types';

/** Families sorted by count descending, empty ones dropped. */
export function buildFamilyFacets(taxonomy: TaxonomyNode): Facet[] {
  return taxonomy.children
    .filter((family) => family.count > 0)
    .map((family) => ({ id: family.id, label: family.label, count: family.count }))
    .sort((a, b) => b.count - a.count);
}

/** Leaves of the selected family, sorted by count descending; [] if none. */
export function buildLeafFacets(taxonomy: TaxonomyNode, familyId: string | null): Facet[] {
  if (familyId === null) return [];
  const family = taxonomy.children.find((f) => f.id === familyId);
  if (family === undefined) return [];
  return [...family.children]
    .filter((leaf) => leaf.count > 0)
    .map((leaf) => ({ id: leaf.id, label: leaf.label, count: leaf.count }))
    .sort((a, b) => b.count - a.count);
}

export interface DiscFacet extends Facet {
  id: DiscFilter;
}

/**
 * Discoverability facet counts, scoped to the selected family when there
 * is one (as in the design mock), from pre-computed stats only.
 */
export function buildDiscFacets(stats: Stats, familyId: string | null): DiscFacet[] {
  const family = familyId === null ? undefined : stats.byFamily.find((f) => f.familyId === familyId);
  const total = family?.count ?? stats.totalBenchmarks;
  const discoverable = family?.discoverableCount ?? stats.totalDiscoverable;
  return [
    { id: 'all', label: 'toutes', count: total },
    { id: 'yes', label: 'découvrable', count: discoverable },
    { id: 'no', label: 'introuvable', count: total - discoverable },
  ];
}
