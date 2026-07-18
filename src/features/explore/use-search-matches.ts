/**
 * MiniSearch over benchmark titles. The index is built once per benchmark
 * list; the hook returns the set of matching ids for the current query,
 * or null when there is no query (meaning: no text constraint).
 */
import MiniSearch from 'minisearch';
import { useMemo } from 'react';

import type { Benchmark } from '@/lib/types';

export function useSearchMatches(
  benchmarks: readonly Benchmark[],
  query: string,
): ReadonlySet<string> | null {
  const index = useMemo(() => {
    const search = new MiniSearch<Benchmark>({
      idField: 'id',
      fields: ['title'],
      searchOptions: { prefix: true, fuzzy: 0.1 },
    });
    search.addAll([...benchmarks]);
    return search;
  }, [benchmarks]);

  return useMemo(() => {
    const trimmed = query.trim();
    if (trimmed === '') return null;
    return new Set(index.search(trimmed).map((result) => String(result.id)));
  }, [index, query]);
}
