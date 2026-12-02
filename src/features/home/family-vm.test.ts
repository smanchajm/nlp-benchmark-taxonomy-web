import { describe, expect, it } from 'vitest';

import { makeStats } from '@/lib/test-fixtures';
import type { Stats, TaxonomyNode } from '@/lib/types';

import { buildFamilyVMs, familyExploreHref } from './family-vm';

const node = (
  id: string,
  count: number,
  children: TaxonomyNode[] = [],
): TaxonomyNode => ({ id, label: `L-${id}`, description: `D-${id}`, count, children });

const taxonomy: TaxonomyNode = node('root', 30, [
  node('fam-small', 10, [node('leaf-a', 3), node('leaf-b', 7)]),
  node('fam-big', 20),
  node('fam-empty', 0),
  node('other', 40),
]);

const stats: Stats = makeStats({
  byFamily: [
    {
      familyId: 'fam-big',
      label: 'L-fam-big',
      count: 20,
      discoverableCount: 16,
      discoverabilityRate: 0.8,
    },
    {
      familyId: 'fam-small',
      label: 'L-fam-small',
      count: 10,
      discoverableCount: 3,
      discoverabilityRate: 0.25,
    },
  ],
});

describe('buildFamilyVMs', () => {
  it('joins counts and rates, sorted by count descending', () => {
    const vms = buildFamilyVMs(taxonomy, stats);
    expect(vms.map((v) => v.id)).toEqual(['fam-big', 'fam-small']);
    expect(vms[0]?.discoverabilityRate).toBe(0.8);
    expect(vms[1]?.discoverabilityRate).toBe(0.25);
  });

  it('leaves out the Unassigned bucket, however large', () => {
    const vms = buildFamilyVMs(taxonomy, stats);
    expect(vms.find((v) => v.id === 'other')).toBeUndefined();
  });

  it('drops empty families', () => {
    const vms = buildFamilyVMs(taxonomy, stats);
    expect(vms.find((v) => v.id === 'fam-empty')).toBeUndefined();
  });

  it('sorts leaves by count descending', () => {
    const small = buildFamilyVMs(taxonomy, stats).find((v) => v.id === 'fam-small');
    expect(small?.leaves.map((l) => l.id)).toEqual(['leaf-b', 'leaf-a']);
  });

  it('defaults a missing rate to 0 rather than throwing', () => {
    const noRates: Stats = { ...stats, byFamily: [] };
    const vms = buildFamilyVMs(taxonomy, noRates);
    expect(vms.every((v) => v.discoverabilityRate === 0)).toBe(true);
  });
});


describe('familyExploreHref', () => {
  it('links a family, or a sub-task within it', () => {
    expect(familyExploreHref('node_0006')).toBe('/explore?family=node_0006');
    expect(familyExploreHref('node_0006', 'node_0040')).toBe(
      '/explore?family=node_0006&leaf=node_0040',
    );
  });
});
