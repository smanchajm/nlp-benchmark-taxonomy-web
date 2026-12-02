/**
 * Pure builders for the facet lists. All counts are read from the
 * pre-computed taxonomy/stats aggregates — nothing is counted here. They
 * are inventory-wide totals: they say how many benchmarks carry a value,
 * not how many remain under the current filters (that figure is the
 * results count above the table).
 */
import type { FacetStats, Stats, TaxonomyNode } from '@/lib/types';

import type { DatasetStatus, Facet, FamilyFacet } from './explore.types';

/** Id of the synthetic family that holds unassigned benchmarks. */
export const UNASSIGNED_FAMILY_ID = 'other';

/**
 * Families by count descending (Unassigned last, it is not a task family),
 * each with its non-empty sub-tasks by count descending.
 */
export function buildFamilyFacets(taxonomy: TaxonomyNode): FamilyFacet[] {
  const toFacet = (node: TaxonomyNode): Facet => ({
    id: node.id,
    label: node.label,
    count: node.count,
  });
  const families = taxonomy.children
    .filter((family) => family.count > 0)
    .map((family) => ({
      ...toFacet(family),
      leaves: family.children
        .filter((leaf) => leaf.count > 0)
        .map(toFacet)
        .sort((a, b) => b.count - a.count),
    }))
    .sort((a, b) => b.count - a.count);
  return [
    ...families.filter((family) => family.id !== UNASSIGNED_FAMILY_ID),
    ...families.filter((family) => family.id === UNASSIGNED_FAMILY_ID),
  ];
}

/** Sub-task id → family id, for every sub-task in the tree. */
export function buildParentIndex(taxonomy: TaxonomyNode): ReadonlyMap<string, string> {
  return new Map(
    taxonomy.children.flatMap((family) => family.children.map((leaf) => [leaf.id, family.id])),
  );
}

/** Labelled facet stats (domains, languages) as display facets. */
export function buildLabelledFacets(stats: readonly FacetStats[]): Facet[] {
  return stats.map((facet) => ({ id: facet.id, label: facet.label, count: facet.count }));
}

/** Years with at least one benchmark, newest first. */
export function buildYearFacets(stats: Stats): Facet[] {
  return stats.byYear
    .filter((entry) => entry.count > 0)
    .map((entry) => ({ id: String(entry.year), label: String(entry.year), count: entry.count }))
    .reverse();
}

export interface DatasetFacet extends Facet {
  id: DatasetStatus;
}

export function buildDatasetFacets(stats: Stats): DatasetFacet[] {
  return [
    { id: 'findable', label: 'Findable', count: stats.totalDiscoverable },
    { id: 'missing', label: 'Not found', count: stats.totalBenchmarks - stats.totalDiscoverable },
  ];
}

/** Families listed before the "+ N more" disclosure. */
export const VISIBLE_FAMILIES = 10;

export interface FamilyListView {
  /** Families to render, in order. */
  shown: FamilyFacet[];
  /** Whether the hidden families are currently listed. */
  expanded: boolean;
  /** Named families behind the disclosure (0 = no disclosure). */
  hiddenNamed: number;
  hasHiddenUnassigned: boolean;
  /** The disclosure cannot close while it hides a checked family. */
  canCollapse: boolean;
  /** Named families in the taxonomy (Unassigned excluded). */
  namedCount: number;
}

/** The family list: top families, plus the rest on request or when checked. */
export function viewFamilyList(
  facets: readonly FamilyFacet[],
  selected: readonly string[],
  userExpanded: boolean,
): FamilyListView {
  const hidden = facets.slice(VISIBLE_FAMILIES);
  const hiddenSelected = hidden.some((family) => selected.includes(family.id));
  const expanded = userExpanded || hiddenSelected;
  const hiddenNamed = hidden.filter((family) => family.id !== UNASSIGNED_FAMILY_ID).length;
  return {
    shown: expanded ? [...facets] : facets.slice(0, VISIBLE_FAMILIES),
    expanded,
    hiddenNamed,
    hasHiddenUnassigned: hidden.length > hiddenNamed,
    canCollapse: !hiddenSelected,
    namedCount: facets.filter((family) => family.id !== UNASSIGNED_FAMILY_ID).length,
  };
}
