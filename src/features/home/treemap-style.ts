/**
 * Pure presentation math for the treemap blocks, transposed from
 * Accueil.dc.html. The discoverability color encoding itself is shared
 * with other features and lives in @/lib/discoverability.
 */
import type { LeafVM } from './home.types';

/**
 * Which leaves fit inside a block (from the design mock):
 * none in narrow blocks; otherwise as many 17.5px rows as fit under the
 * ~62px family header, and only if at least two fit (unless all do).
 */
export function visibleLeaves(
  leaves: readonly LeafVM[],
  blockWidthFraction: number,
  blockHeightPx: number,
): LeafVM[] {
  if (blockWidthFraction <= 0.1) return [];
  const fit = Math.max(0, Math.floor((blockHeightPx - 62) / 17.5));
  if (fit >= leaves.length) return [...leaves];
  if (fit >= 2) return leaves.slice(0, fit);
  return [];
}

export interface BlockTypography {
  padding: string;
  fontSize: string;
}

/** Padding and type size scale with the block's approximate rendered area. */
export function blockTypography(areaPx: number): BlockTypography {
  return {
    padding: areaPx > 2600 ? '10px 13px' : '4px 7px',
    fontSize: areaPx > 6500 ? '15px' : areaPx > 2000 ? '12.5px' : '9.5px',
  };
}

/**
 * Approximate rendered pixel area of a block at full layout width,
 * used to pick typography (from the design mock's constants).
 */
export function approxBlockAreaPx(widthFraction: number, heightFraction: number): number {
  return widthFraction * heightFraction * 1200 * 530;
}
