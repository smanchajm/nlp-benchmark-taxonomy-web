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
    const [row] = buildRows([bench('b1', { venue: 'LREC', datasetUrl: 'https://x', datasetAlive: true })], labels);
    expect(row).toMatchObject({ family: 'L-fam-a', venue: 'LREC', datasetUrl: 'https://x' });
  });

  it('falls back on a dash for unknown families', () => {
    const [row] = buildRows([bench('b2', { familyId: 'zzz' })], labels);
    expect(row?.family).toBe('—');
  });

  it('hides a dataset link that did not answer', () => {
    const [row] = buildRows([bench('b3', { datasetUrl: 'https://x', datasetAlive: false })], labels);
    expect(row?.datasetUrl).toBeNull();
  });
});
