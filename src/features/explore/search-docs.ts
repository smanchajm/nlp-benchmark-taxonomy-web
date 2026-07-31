/**
 * Pure builder for the search documents.
 *
 * Indexed text: the paper title, the English paraphrases of the task and
 * the domain, the taxonomy labels and their discriminant descriptions
 * (still authored in French in the source tree), and the facet wording
 * ("legal", "English") so a reader can query the way the sidebar reads.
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
   * the facet labels of the application domain and of each language.
   */
  domain: string;
  /** Taxonomy labels and descriptions of the family and leaf. */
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
