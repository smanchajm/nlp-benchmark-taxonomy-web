import { describe, expect, it } from 'vitest';

import { makeNode as node, makeStats } from '@/lib/test-fixtures';

import {
  buildDatasetFacets,
  buildFamilyFacets,
  buildParentIndex,
  buildYearFacets,
  viewFamilyList,
  VISIBLE_FAMILIES,
} from './explore-facets';

const taxonomy = node('root', 40, [
  node('other', 25),
  node('fam-a', 10, [node('leaf-a1', 3), node('leaf-a2', 7), node('leaf-a3', 0)]),
  node('fam-b', 5),
  node('fam-empty', 0),
]);

describe('buildFamilyFacets', () => {
  it('sorts by count, drops empty families, and puts Unassigned last', () => {
    expect(buildFamilyFacets(taxonomy).map((f) => f.id)).toEqual(['fam-a', 'fam-b', 'other']);
  });

  it('lists non-empty sub-tasks by count', () => {
    const [famA] = buildFamilyFacets(taxonomy);
    expect(famA?.leaves.map((l) => l.id)).toEqual(['leaf-a2', 'leaf-a1']);
  });
});

describe('buildParentIndex', () => {
  it('maps each sub-task to its family', () => {
    expect(buildParentIndex(taxonomy).get('leaf-a2')).toBe('fam-a');
    expect(buildParentIndex(taxonomy).has('fam-b')).toBe(false);
  });
});

describe('buildYearFacets', () => {
  it('keeps years with benchmarks, newest first', () => {
    const stats = makeStats({
      byYear: [
        { year: 2013, count: 2, cumulative: 2 },
        { year: 2014, count: 0, cumulative: 2 },
        { year: 2015, count: 5, cumulative: 7 },
      ],
    });
    expect(buildYearFacets(stats).map((f) => f.id)).toEqual(['2015', '2013']);
  });
});

describe('buildDatasetFacets', () => {
  it('splits the total into findable and not found', () => {
    expect(buildDatasetFacets(makeStats()).map((f) => f.count)).toEqual([21, 9]);
  });
});

describe('viewFamilyList', () => {
  const many = buildFamilyFacets(
    node('root', 0, [
      ...Array.from({ length: 14 }, (_, i) => node(`f${i}`, 100 - i)),
      node('other', 1),
    ]),
  );

  it('shows the top families and counts the rest', () => {
    const view = viewFamilyList(many, [], false);
    expect(view.shown).toHaveLength(VISIBLE_FAMILIES);
    expect(view.hiddenNamed).toBe(4);
    expect(view.hasHiddenUnassigned).toBe(true);
    expect(view.namedCount).toBe(14);
    expect(view.canCollapse).toBe(true);
  });

  it('expands on request', () => {
    expect(viewFamilyList(many, [], true).shown).toHaveLength(15);
  });

  it('stays expanded while a hidden family is checked', () => {
    const view = viewFamilyList(many, ['other'], false);
    expect(view.expanded).toBe(true);
    expect(view.canCollapse).toBe(false);
  });
});
