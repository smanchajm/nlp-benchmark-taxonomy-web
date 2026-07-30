/**
 * Pure builder for the search documents.
 *
 * The corpus text (title, paraphrased task and domain) is English, while
 * the taxonomy and facet labels are French. Both are indexed so a reader
 * can search in either language: "sarcasm" and "non-literal" reach the
 * same benchmarks as "non-littéral", and the facet wording ("juridique",
 * "anglais") works as a query too.
 */
import type { Benchmark, FacetStats, TaxonomyNode } from '@/lib/types';

import { flattenTaxonomy } from '@/lib/taxonomy';

export interface SearchDoc {
  id: string;
  title: string;
  /** English paraphrase of what is being classified. */
  task: string;
  /**
   * English paraphrase of the text domain, its fine-grained label, and
   * the French label of the application domain and of each language.
   */
  domain: string;
  /** French taxonomy labels and descriptions of the family and leaf. */
  taxonomy: string;
}

function nodeText(node: TaxonomyNode | undefined): string {
  return node === undefined ? '' : `${node.label} ${node.description}`;
}

const labelIndex = (facets: readonly FacetStats[]): ReadonlyMap<string, string> =>
  new Map(facets.map((facet) => [facet.id, facet.label]));

export function buildSearchDocs(
  benchmarks: readonly Benchmark[],
  taxonomy: TaxonomyNode,
  domainFacets: readonly FacetStats[],
  languageFacets: readonly FacetStats[],
): SearchDoc[] {
  const nodes = new Map(flattenTaxonomy(taxonomy).map((node) => [node.id, node]));
  const domainLabels = labelIndex(domainFacets);
  const languageLabels = labelIndex(languageFacets);

  return benchmarks.map((benchmark) => ({
    id: benchmark.id,
    title: benchmark.title,
    task: benchmark.taskDescription ?? '',
    domain: [
      benchmark.domainDescription,
      benchmark.domain,
      domainLabels.get(benchmark.thematicDomain),
      ...benchmark.languages.map((code) => languageLabels.get(code)),
    ]
      .filter((value) => value !== null && value !== undefined)
      .join(' '),
    taxonomy:
      benchmark.leafId === benchmark.familyId
        ? nodeText(nodes.get(benchmark.familyId))
        : `${nodeText(nodes.get(benchmark.familyId))} ${nodeText(nodes.get(benchmark.leafId))}`,
  }));
}
