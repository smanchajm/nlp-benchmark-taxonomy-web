/** Display-only results table with pagination controls. */
import { INK_ON_DARK, INK_ON_LIGHT, rateToColor } from '@/lib/discoverability';

import type { BenchmarkRow } from './explore.types';
import type { PageSlice } from './filter-benchmarks';

const GRID = 'grid grid-cols-[2.2fr_1.8fr_0.8fr_1fr_1.2fr] gap-4 px-5';

function StatusPill({ discoverable }: { discoverable: boolean }) {
  return (
    <span
      className="numeric inline-block justify-self-start rounded-full px-3 py-0.5 text-[12px] font-medium"
      style={{
        background: rateToColor(discoverable ? 1 : 0),
        color: discoverable ? INK_ON_LIGHT : INK_ON_DARK,
      }}
    >
      {discoverable ? 'découvrable' : 'introuvable'}
    </span>
  );
}

function PagerButton({
  label,
  enabled,
  onClick,
}: {
  label: string;
  enabled: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={!enabled}
      onClick={onClick}
      className={`rounded-lg border border-border bg-card px-3.5 py-1.5 text-[13px] font-medium shadow-xs transition-colors ${
        enabled ? 'text-foreground hover:bg-accent' : 'cursor-default text-muted-foreground/50'
      }`}
    >
      {label}
    </button>
  );
}

export interface ResultsTableProps {
  rows: BenchmarkRow[];
  colTwoLabel: string;
  page: PageSlice<unknown>;
  totalResults: number;
  onPrevPage: () => void;
  onNextPage: () => void;
}

export default function ResultsTable({
  rows,
  colTwoLabel,
  page,
  totalResults,
  onPrevPage,
  onNextPage,
}: ResultsTableProps) {
  return (
    <main className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
      <div
        className={`${GRID} border-b border-border bg-muted py-3 text-[12.5px] font-semibold text-muted-foreground`}
      >
        <span>benchmark</span>
        <span>{colTwoLabel}</span>
        <span>année</span>
        <span>venue</span>
        <span>statut</span>
      </div>

      {rows.map((row) => (
        <div
          key={row.id}
          className={`${GRID} items-center border-b border-border/50 py-3 text-sm`}
        >
          <span className="font-semibold">{row.title}</span>
          <span className="truncate text-muted-foreground">{row.colTwo}</span>
          <span className="numeric text-muted-foreground">{row.year}</span>
          <span className="text-muted-foreground">{row.venue}</span>
          <StatusPill discoverable={row.discoverable} />
        </div>
      ))}

      {rows.length === 0 && (
        <div className="px-5 py-12 text-center text-sm text-muted-foreground">
          Aucun benchmark ne correspond à ces filtres.
        </div>
      )}

      <div className="flex items-center justify-between border-t border-border bg-muted px-5 py-3">
        <span className="numeric text-[13px] text-muted-foreground">
          {totalResults === 0
            ? '0 résultat'
            : `${page.from}–${page.to} sur ${totalResults.toLocaleString('fr-FR')}`}
        </span>
        <div className="flex gap-2">
          <PagerButton label="← précédent" enabled={page.pageIndex > 0} onClick={onPrevPage} />
          <PagerButton
            label="suivant →"
            enabled={page.pageIndex < page.pageCount - 1}
            onClick={onNextPage}
          />
        </div>
      </div>
    </main>
  );
}
