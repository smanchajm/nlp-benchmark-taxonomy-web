import { describe, expect, it } from 'vitest';

import { makeBenchmark as bench, makeNode as node } from '@/lib/test-fixtures';

import { buildLabelIndex, buildRows } from './explore-rows';

const taxonomy = node('root', 3, [node('fam-a', 2, [node('leaf-a', 2)]), node('fam-b', 1)]);
const labels = buildLabelIndex(taxonomy);

describe('buildLabelIndex', () => {
  it('indexes families and sub-tasks', () => {
    expect(labels.get('fam-a')).toBe('L-fam-a');
    expect(labels.get('leaf-a')).toBe('L-leaf-a');
  });
});

describe('buildRows', () => {
  it('shows the family label, year, venue and dataset link', () => {
    const [row] = buildRows([bench('b1', { venues: ['lrec'], datasetUrl: 'https://x' })], labels);
    expect(row).toMatchObject({ family: 'L-fam-a', venue: 'LREC', datasetUrl: 'https://x' });
  });

  it('falls back on a dash for unknown families and missing venues', () => {
    const [row] = buildRows([bench('b2', { familyId: 'zzz', venues: [] })], labels);
    expect(row).toMatchObject({ family: '—', venue: '—' });
  });
});
