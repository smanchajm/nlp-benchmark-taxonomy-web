/**
 * Pure view-model for an expanded results row: everything the details
 * panel shows, read from the benchmark record and the label indexes.
 */
import { findableDatasetUrl } from '@/lib/discoverability';
import { formatIsoDate } from '@/lib/format';
import type { Benchmark } from '@/lib/types';

import type { BenchmarkDetails, DetailLink } from './explore.types';

export interface DetailLabels {
  taxonomy: ReadonlyMap<string, string>;
  languages: ReadonlyMap<string, string>;
  domains: ReadonlyMap<string, string>;
}

/** "A", "A and B", "A, B and C". */
export function joinNames(names: readonly string[]): string {
  if (names.length <= 1) return names.join('');
  return `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`;
}

/**
 * Plain-text reference built only from the record's own fields:
 * authors, year, title, full venue name, then the DOI (or the Anthology
 * page when there is no DOI).
 */
export function formatCitation(
  benchmark: Pick<Benchmark, 'authors' | 'year' | 'title' | 'venueFull' | 'doi' | 'url'>,
): string {
  const parts = [
    benchmark.authors.length > 0 ? `${joinNames(benchmark.authors)}.` : null,
    `${benchmark.year}.`,
    `${benchmark.title}.`,
    `In ${benchmark.venueFull}.`,
    benchmark.doi !== null ? `https://doi.org/${benchmark.doi}` : benchmark.url,
  ];
  return parts.filter((part): part is string => part !== null).join(' ');
}

/** The ACL Anthology serves a BibTeX entry next to every paper page. */
export function anthologyBibtexUrl(anthologyId: string): string {
  return `https://aclanthology.org/${anthologyId}.bib`;
}

/** Application domain label, followed by the finer domain when it says more. */
export function describeDomain(
  benchmark: Pick<Benchmark, 'thematicDomain' | 'domain'>,
  domains: ReadonlyMap<string, string>,
): string {
  const label = domains.get(benchmark.thematicDomain) ?? benchmark.thematicDomain;
  const fine = benchmark.domain?.trim() ?? '';
  const same = [benchmark.thematicDomain, label].some(
    (value) => value.toLowerCase() === fine.toLowerCase(),
  );
  return fine === '' || same ? label : `${label} · ${fine}`;
}

export function buildBenchmarkDetails(
  benchmark: Benchmark,
  labels: DetailLabels,
  linksCheckedOn: string,
): BenchmarkDetails {
  const findable = findableDatasetUrl(benchmark);
  const links: DetailLink[] = [];
  if (benchmark.url !== null) links.push({ label: 'Paper', href: benchmark.url });
  if (findable !== null) links.push({ label: 'Dataset', href: findable });
  if (benchmark.codeUrl !== null) links.push({ label: 'Code', href: benchmark.codeUrl });

  const hubs: DetailLink[] = [];
  if (benchmark.onHuggingFace) {
    hubs.push({
      label: 'Hugging Face',
      href:
        benchmark.hfRepoId !== null
          ? `https://huggingface.co/datasets/${benchmark.hfRepoId}`
          : null,
    });
  }
  if (benchmark.onPapersWithCode) hubs.push({ label: 'Papers with Code', href: null });

  const deadDataset =
    benchmark.datasetUrl !== null && findable === null
      ? { href: benchmark.datasetUrl, checkedOn: formatIsoDate(linksCheckedOn) }
      : null;

  return {
    family: labels.taxonomy.get(benchmark.familyId) ?? '—',
    subtask:
      benchmark.leafId === benchmark.familyId
        ? null
        : (labels.taxonomy.get(benchmark.leafId) ?? null),
    judgment: benchmark.taskDescription,
    languages:
      benchmark.languages.length > 0
        ? benchmark.languages.map((code) => labels.languages.get(code) ?? code).join(', ')
        : '—',
    domain: describeDomain(benchmark, labels.domains),
    venue: benchmark.venueFull,
    links,
    deadDataset,
    hubs,
    suites: benchmark.suites,
    citation: formatCitation(benchmark),
    bibtexUrl: anthologyBibtexUrl(benchmark.anthologyId),
  };
}
