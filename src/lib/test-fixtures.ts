/**
 * Test-only builders for domain records, so a schema change touches one
 * place instead of every test file. Never imported by app code.
 */
import type { Benchmark, Stats, TaxonomyNode } from '@/lib/types';

export function makeBenchmark(id: string, over: Partial<Benchmark> = {}): Benchmark {
  return {
    id,
    title: `T-${id}`,
    year: 2020,
    authors: [],
    venues: ['acl'],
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
    datasetUrl: null,
    codeUrl: null,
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
    familyCount: 3,
    leafCount: 3,
    byYear: [],
    byFamily: [],
    byThematicDomain: [],
    byLanguage: [],
    ...over,
  };
}
