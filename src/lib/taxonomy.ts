/**
 * Pure helpers over the taxonomy tree. No data loading here — callers get
 * the tree from `@/lib/data-access` and pass it in, which keeps these
 * functions trivially testable.
 */
import type { TaxonomyNode } from '@/lib/types';

/** Id of the synthetic family holding benchmarks no task family fits (scripts/build-data.py). */
export const UNASSIGNED_FAMILY_ID = 'other';

/** Depth-first flatten of a taxonomy (sub)tree, the given node included. */
export function flattenTaxonomy(node: TaxonomyNode): TaxonomyNode[] {
  return [node, ...node.children.flatMap(flattenTaxonomy)];
}

/** Find a node by id anywhere in the (sub)tree, or undefined. */
export function findNodeById(root: TaxonomyNode, id: string): TaxonomyNode | undefined {
  if (root.id === id) return root;
  for (const child of root.children) {
    const found = findNodeById(child, id);
    if (found) return found;
  }
  return undefined;
}
