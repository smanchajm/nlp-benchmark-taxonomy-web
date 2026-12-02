/**
 * Pure presentation rules for the treemap blocks (design reference:
 * docs/design/reference/home.html). The discoverability colour encoding is
 * shared with other features and lives in @/lib/discoverability.
 */

/** A block shows its family name only from this size up; below, just the count. */
export const LABEL_MIN_WIDTH_PX = 100;
export const LABEL_MIN_HEIGHT_PX = 90;

export function labelFits(widthPx: number, heightPx: number): boolean {
  return widthPx >= LABEL_MIN_WIDTH_PX && heightPx >= LABEL_MIN_HEIGHT_PX;
}

/** Roomier padding for named blocks, tighter for count-only ones. */
export function blockPadding(showsLabel: boolean): string {
  return showsLabel ? '12px 14px' : '8px';
}
