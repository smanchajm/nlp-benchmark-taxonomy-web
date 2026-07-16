/**
 * Data-contract smoke test: the generated JSON in src/data/ must satisfy
 * the Zod schemas and be internally consistent. Catches drift between
 * scripts/build-data.py and src/lib/types.ts.
 */
import { describe, expect, it } from 'vitest';

import { getBenchmarks, getStats, getTaxonomy } from '@/lib/data-access';
import { findNodeById, flattenTaxonomy } from '@/lib/taxonomy';

describe('generated data files', () => {
  it('parse against the schemas and agree on totals', () => {
    const benchmarks = getBenchmarks();
    const taxonomy = getTaxonomy();
    const stats = getStats();

    expect(benchmarks.length).toBe(stats.totalBenchmarks);
    expect(taxonomy.count).toBe(stats.totalBenchmarks);
    expect(taxonomy.children).toHaveLength(stats.familyCount);
  });

  it('every benchmark points at existing taxonomy nodes', () => {
    const taxonomy = getTaxonomy();
    const ids = new Set(flattenTaxonomy(taxonomy).map((n) => n.id));
    for (const b of getBenchmarks()) {
      expect(ids.has(b.familyId)).toBe(true);
      expect(ids.has(b.leafId)).toBe(true);
    }
  });

  it('family counts match the attached benchmarks', () => {
    const taxonomy = getTaxonomy();
    const benchmarks = getBenchmarks();
    for (const family of taxonomy.children) {
      const attached = benchmarks.filter((b) => b.familyId === family.id).length;
      expect(findNodeById(taxonomy, family.id)?.count).toBe(attached);
    }
  });
});
