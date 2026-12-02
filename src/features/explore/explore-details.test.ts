import { describe, expect, it } from 'vitest';

import { makeBenchmark } from '@/lib/test-fixtures';

import {
  anthologyBibtexUrl,
  buildBenchmarkDetails,
  describeDomain,
  formatCitation,
  joinNames,
} from './explore-details';

const labels = {
  taxonomy: new Map([
    ['fam-a', 'NLI'],
    ['leaf-a', 'Classical NLI'],
  ]),
  languages: new Map([
    ['eng', 'English'],
    ['fra', 'French'],
  ]),
  domains: new Map([
    ['general', 'General'],
    ['biomedical', 'Biomedical'],
  ]),
};

describe('joinNames', () => {
  it('joins with commas and a final "and"', () => {
    expect(joinNames([])).toBe('');
    expect(joinNames(['A'])).toBe('A');
    expect(joinNames(['A', 'B'])).toBe('A and B');
    expect(joinNames(['A', 'B', 'C'])).toBe('A, B and C');
  });
});

describe('formatCitation', () => {
  it('uses the DOI when there is one', () => {
    const b = makeBenchmark('x', {
      authors: ['Ada Lovelace', 'Alan Turing'],
      year: 2024,
      title: 'A Benchmark',
      venueFull: 'ACL 2024, Long Papers',
      doi: '10.18653/v1/x',
      url: 'https://aclanthology.org/x/',
    });
    expect(formatCitation(b)).toBe(
      'Ada Lovelace and Alan Turing. 2024. A Benchmark. In ACL 2024, Long Papers. https://doi.org/10.18653/v1/x',
    );
  });

  it('falls back to the Anthology page, and skips missing authors', () => {
    const b = makeBenchmark('x', { title: 'T', url: 'https://aclanthology.org/x/' });
    expect(formatCitation(b)).toBe(
      '2020. T. In Annual Meeting of the Association for Computational Linguistics (ACL) 2020. https://aclanthology.org/x/',
    );
  });
});

describe('anthologyBibtexUrl', () => {
  it('points at the Anthology .bib file', () => {
    expect(anthologyBibtexUrl('2024.eacl-long.14')).toBe(
      'https://aclanthology.org/2024.eacl-long.14.bib',
    );
  });
});

describe('describeDomain', () => {
  it('adds the finer domain only when it says more', () => {
    expect(describeDomain({ thematicDomain: 'general', domain: 'general' }, labels.domains)).toBe(
      'General',
    );
    expect(describeDomain({ thematicDomain: 'general', domain: null }, labels.domains)).toBe(
      'General',
    );
    expect(
      describeDomain({ thematicDomain: 'biomedical', domain: 'clinical notes' }, labels.domains),
    ).toBe('Biomedical · clinical notes');
  });
});

describe('buildBenchmarkDetails', () => {
  it('lists paper, findable dataset and code links, and the hubs', () => {
    const b = makeBenchmark('x', {
      url: 'https://aclanthology.org/x/',
      datasetUrl: 'https://data',
      datasetAlive: true,
      codeUrl: 'https://code',
      onHuggingFace: true,
      hfRepoId: 'org/set',
      onPapersWithCode: true,
      languages: ['eng', 'fra'],
      taskDescription: 'Decide entailment.',
    });
    const d = buildBenchmarkDetails(b, labels, '2026-11-10');
    expect(d.family).toBe('NLI');
    expect(d.subtask).toBe('Classical NLI');
    expect(d.judgment).toBe('Decide entailment.');
    expect(d.languages).toBe('English, French');
    expect(d.links.map((l) => l.label)).toEqual(['Paper', 'Dataset', 'Code']);
    expect(d.deadDataset).toBeNull();
    expect(d.hubs).toEqual([
      { label: 'Hugging Face', href: 'https://huggingface.co/datasets/org/set' },
      { label: 'Papers with Code', href: null },
    ]);
  });

  it('keeps an unreachable dataset link apart, with its check date', () => {
    const b = makeBenchmark('x', { datasetUrl: 'https://gone', datasetAlive: false });
    const d = buildBenchmarkDetails(b, labels, '2026-11-10');
    expect(d.links).toEqual([]);
    expect(d.deadDataset).toEqual({ href: 'https://gone', checkedOn: '10 Nov 2026' });
  });

  it('has no sub-task for a leafless family', () => {
    const b = makeBenchmark('x', { leafId: 'fam-a' });
    expect(buildBenchmarkDetails(b, labels, '2026-11-10').subtask).toBeNull();
  });
});
