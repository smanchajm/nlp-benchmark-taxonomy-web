/** "Showing X of N" + "Load more", or the empty state. Display only. */
export interface ResultsFooterProps {
  shown: number;
  total: number;
  /** Rows the next click adds (0 = everything is loaded). */
  nextCount: number;
  canClear: boolean;
  onLoadMore: () => void;
  onClearAll: () => void;
}

export default function ResultsFooter({
  shown,
  total,
  nextCount,
  canClear,
  onLoadMore,
  onClearAll,
}: ResultsFooterProps) {
  if (total === 0) {
    return (
      <div className="flex flex-col items-center gap-3 px-4 py-14 text-center">
        <p className="m-0 text-[15px] text-cd-text-3">No benchmark matches these filters.</p>
        {canClear && (
          <button type="button" onClick={onClearAll} className="cd-button cd-button--outline">
            Clear all filters
          </button>
        )}
      </div>
    );
  }
  return (
    <div className="flex flex-col items-center gap-3 px-4 pt-7 pb-8">
      <p className="m-0 text-sm text-cd-text-3">
        Showing {shown.toLocaleString('en-US')} of {total.toLocaleString('en-US')}
      </p>
      {nextCount > 0 && (
        <button
          type="button"
          onClick={onLoadMore}
          className="cd-button cd-button--outline min-h-12 px-6"
        >
          Load {nextCount} more
        </button>
      )}
    </div>
  );
}
