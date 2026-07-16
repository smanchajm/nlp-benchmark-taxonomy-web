import { describe, expect, it } from 'vitest';

import { findNodeById, flattenTaxonomy } from '@/lib/taxonomy';
import type { TaxonomyNode } from '@/lib/types';

const leaf = (id: string): TaxonomyNode => ({
  id,
  label: `Leaf ${id}`,
  description: '',
  count: 1,
  children: [],
});

const tree: TaxonomyNode = {
  id: 'root',
  label: 'Root',
  description: '',
  count: 4,
  children: [
    {
      id: 'fam-a',
      label: 'Family A',
      description: '',
      count: 3,
      children: [leaf('a1'), leaf('a2')],
    },
    // leafless family: acts as its own leaf
    leaf('fam-b'),
  ],
};

describe('flattenTaxonomy', () => {
  it('returns every node once, depth-first, root included', () => {
    expect(flattenTaxonomy(tree).map((n) => n.id)).toEqual([
      'root',
      'fam-a',
      'a1',
      'a2',
      'fam-b',
    ]);
  });

  it('flattens a single leaf to itself', () => {
    expect(flattenTaxonomy(leaf('solo'))).toEqual([leaf('solo')]);
  });
});

describe('findNodeById', () => {
  it('finds the root itself', () => {
    expect(findNodeById(tree, 'root')?.id).toBe('root');
  });

  it('finds a nested leaf', () => {
    expect(findNodeById(tree, 'a2')?.label).toBe('Leaf a2');
  });

  it('finds a leafless family', () => {
    expect(findNodeById(tree, 'fam-b')?.id).toBe('fam-b');
  });

  it('returns undefined for an unknown id', () => {
    expect(findNodeById(tree, 'nope')).toBeUndefined();
  });
});
