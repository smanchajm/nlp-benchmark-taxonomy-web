import { describe, expect, it } from 'vitest';

import type { Benchmark, TaxonomyNode } from '@/lib/types';

import { buildLabelIndex, buildRows } from './explore-rows';

const node = (id: string, count: number, children: TaxonomyNode[] = []): TaxonomyNode => ({
  id,
  label: `L-${id}`,
  description: '',
  count,
  children,
});

const taxonomy = node('root', 3, [node('fam-a', 2, [node('leaf-a1', 2)]), node('fam-b', 1)]);
const labels = buildLabelIndex(taxonomy);

const bench = (id: string, over: Partial<Benchmark> = {}): Benchmark => ({
  id,
  title: `Title ${id}`,
  year: 2021,
  authors: [],
  venues: ['lrec'],
  venueType: 'non_acl_venue',
  languages: ['und'],
  familyId: 'fam-a',
  leafId: 'leaf-a1',
  taskDescription: null,
  domainDescription: null,
  thematicDomain: 'general',
  domain: null,
  citedBy: null,
  url: null,
  pdfUrl: null,
  datasetUrl: 'https://x',
  codeUrl: null,
  ...over,
});

describe('buildLabelIndex', () => {
  it('indexes every node label by id', () => {
    expect(labels.get('fam-b')).toBe('L-fam-b');
    expect(labels.get('leaf-a1')).toBe('L-leaf-a1');
  });
});

describe('buildRows', () => {
  it('shows the family label when no family is selected', () => {
    const rows = buildRows([bench('b1')], false, labels);
    expect(rows[0]).toMatchObject({ colTwo: 'L-fam-a', venue: 'LREC', discoverable: true });
  });

  it('shows the leaf label when a family is selected', () => {
    expect(buildRows([bench('b1')], true, labels)[0]?.colTwo).toBe('L-leaf-a1');
  });

  it('shows a dash for family-level attachment when a family is selected', () => {
    const row = buildRows([bench('b2', { familyId: 'fam-b', leafId: 'fam-b' })], true, labels)[0];
    expect(row?.colTwo).toBe('—');
  });

  it('handles missing venues and dataset URLs', () => {
    const row = buildRows([bench('b3', { venues: [], datasetUrl: null })], false, labels)[0];
    expect(row).toMatchObject({ venue: '—', discoverable: false });
  });
});
