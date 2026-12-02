/**
 * Test-only builders for domain records, so a schema change touches one
 * place instead of every test file. Never imported by app code.
 */
import type { Benchmark, Stats, TaxonomyNode } from '@/lib/types';

export function makeBenchmark(id: string, over: Partial<Benchmark> = {}): Benchmark {
  return {
    id,
    anthologyId: `2020.acl-main.${id}`,
    title: `T-${id}`,
    year: 2020,
    authors: [],
    venue: 'ACL',
    venueFull: 'Annual Meeting of the Association for Computational Linguistics (ACL) 2020',
    venueType: 'acl_venue',
    languages: ['eng'],
    familyId: 'fam-a',
    leafId: 'leaf-a',
    taskDescription: null,
    domainDescription: null,
    thematicDomain: 'general',
    domain: null,
    citedBy: null,
    url: null,
    pdfUrl: null,
    doi: null,
    datasetUrl: null,
    datasetAlive: null,
    codeUrl: null,
    onHuggingFace: false,
    hfRepoId: null,
    onPapersWithCode: false,
    suites: [],
    ...over,
  };
}

export function makeNode(id: string, count: number, children: TaxonomyNode[] = []): TaxonomyNode {
  return { id, label: `L-${id}`, description: `D-${id}`, count, children };
}

export function makeStats(over: Partial<Stats> = {}): Stats {
  return {
    totalBenchmarks: 30,
    totalDiscoverable: 21,
    totalNotDiscoverable: 9,
    totalWithDatasetLink: 24,
    totalWithCodeLink: 10,
    totalOnHub: 8,
    unassignedCount: 2,
    familyCount: 3,
    namedFamilyCount: 2,
    leafCount: 3,
    byYear: [],
    byFamily: [],
    byThematicDomain: [],
    byLanguage: [],
    source: {
      repository: 'https://github.com/example/repo',
      commit: 'abc1234',
      updatedOn: '2026-11-29',
      linksCheckedOn: '2026-11-10',
      hubsCheckedOn: '2026-11-14',
    },
    ...over,
  };
}
