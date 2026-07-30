import { describe, expect, it } from 'vitest';

import type { Benchmark, FacetStats, TaxonomyNode } from '@/lib/types';

import { buildSearchDocs } from './search-docs';

const domainFacets: FacetStats[] = [
  { id: 'general', label: 'généraliste', count: 1 },
  { id: 'legal', label: 'juridique', count: 1 },
];
const languageFacets: FacetStats[] = [
  { id: 'eng', label: 'anglais', count: 1 },
  { id: 'fra', label: 'français', count: 1 },
];

const node = (id: string, children: TaxonomyNode[] = []): TaxonomyNode => ({
  id,
  label: `Label ${id}`,
  description: `Description ${id}`,
  count: 1,
  children,
});

const taxonomy = node('root', [node('fam-a', [node('leaf-a1')]), node('fam-b')]);

const bench = (over: Partial<Benchmark> = {}): Benchmark => ({
  id: 'b1',
  title: 'A Corpus of Tweets',
  year: 2020,
  authors: [],
  venues: ['acl'],
  venueType: 'acl_venue',
  languages: ['eng'],
  familyId: 'fam-a',
  leafId: 'leaf-a1',
  taskDescription: 'Determine the polarity of a short text.',
  domainDescription: 'Short informal social media posts.',
  thematicDomain: 'general',
  domain: 'social_media',
  citedBy: null,
  url: null,
  pdfUrl: null,
  datasetUrl: null,
  codeUrl: null,
  ...over,
});

describe('buildSearchDocs', () => {
  it('carries the title and English paraphrases', () => {
    const [doc] = buildSearchDocs([bench()], taxonomy, domainFacets, languageFacets);
    expect(doc).toMatchObject({
      id: 'b1',
      title: 'A Corpus of Tweets',
      task: 'Determine the polarity of a short text.',
    });
    expect(doc?.domain).toBe(
      'Short informal social media posts. social_media généraliste anglais',
    );
  });

  it('indexes the French facet labels of the domain and every language', () => {
    const [doc] = buildSearchDocs(
      [bench({ thematicDomain: 'legal', languages: ['eng', 'fra'] })],
      taxonomy,
      domainFacets,
      languageFacets,
    );
    expect(doc?.domain).toContain('juridique');
    expect(doc?.domain).toContain('anglais');
    expect(doc?.domain).toContain('français');
  });

  it('skips labels for codes missing from the facet lists', () => {
    const [doc] = buildSearchDocs(
      [bench({ thematicDomain: 'ghost', languages: ['xxx'] })],
      taxonomy,
      domainFacets,
      languageFacets,
    );
    expect(doc?.domain).toBe('Short informal social media posts. social_media');
  });

  it('includes the French labels and descriptions of family and leaf', () => {
    const [doc] = buildSearchDocs([bench()], taxonomy, domainFacets, languageFacets);
    expect(doc?.taxonomy).toBe(
      'Label fam-a Description fam-a Label leaf-a1 Description leaf-a1',
    );
  });

  it('does not repeat the family when it is its own leaf', () => {
    const [doc] = buildSearchDocs(
      [bench({ familyId: 'fam-b', leafId: 'fam-b' })],
      taxonomy,
      domainFacets,
      languageFacets,
    );
    expect(doc?.taxonomy).toBe('Label fam-b Description fam-b');
  });

  it('turns missing paraphrases into empty strings', () => {
    const [doc] = buildSearchDocs(
      [
        bench({
          taskDescription: null,
          domainDescription: null,
          domain: null,
          thematicDomain: 'ghost',
          languages: [],
        }),
      ],
      taxonomy,
      domainFacets,
      languageFacets,
    );
    expect(doc).toMatchObject({ task: '', domain: '' });
  });

  it('tolerates a benchmark pointing at an unknown node', () => {
    const [doc] = buildSearchDocs(
      [bench({ familyId: 'ghost', leafId: 'ghost' })],
      taxonomy,
      domainFacets,
      languageFacets,
    );
    expect(doc?.taxonomy).toBe('');
  });
});
