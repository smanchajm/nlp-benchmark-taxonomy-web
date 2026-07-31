import { describe, expect, it } from 'vitest';

import type { Stats, TaxonomyNode } from '@/lib/types';

import { buildFamilyVMs } from './family-vm';

const node = (
  id: string,
  count: number,
  children: TaxonomyNode[] = [],
): TaxonomyNode => ({ id, label: `L-${id}`, description: `D-${id}`, count, children });

const taxonomy: TaxonomyNode = node('root', 30, [
  node('fam-small', 10, [node('leaf-a', 3), node('leaf-b', 7)]),
  node('fam-big', 20),
  node('fam-empty', 0),
]);

const stats: Stats = {
  totalBenchmarks: 30,
  totalDiscoverable: 19,
  familyCount: 3,
  leafCount: 3,
  byYear: [{ year: 2020, count: 30, cumulative: 30 }],
  byFamily: [
    {
      familyId: 'fam-big',
      label: 'L-fam-big',
      count: 20,
      discoverableCount: 16,
      discoverabilityRate: 0.8,
      byThematicDomain: { general: 20 },
      byLanguage: { eng: 20 },
    },
    {
      familyId: 'fam-small',
      label: 'L-fam-small',
      count: 10,
      discoverableCount: 3,
      discoverabilityRate: 0.25,
      byThematicDomain: { general: 10 },
      byLanguage: { eng: 10 },
    },
  ],
  byThematicDomain: [{ id: 'general', label: 'gÃ©nÃ©raliste', count: 30 }],
  byLanguage: [{ id: 'eng', label: 'English', count: 30 }],
};

describe('buildFamilyVMs', () => {
  it('joins counts and rates, sorted by count descending', () => {
    const vms = buildFamilyVMs(taxonomy, stats);
    expect(vms.map((v) => v.id)).toEqual(['fam-big', 'fam-small']);
    expect(vms[0]?.discoverabilityRate).toBe(0.8);
    expect(vms[1]?.discoverabilityRate).toBe(0.25);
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

