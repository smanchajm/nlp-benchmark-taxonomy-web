/**
 * Pure presentation math for the treemap blocks, transposed from
 * Accueil.dc.html onto the rubric hue (the design used blue; tokens allow
 * one accent hue only). Colors are absolute oklch values computed from the
 * data — they encode discoverability and must not flip with the UI theme,
 * which is why they do not reference token variables.
 */
import type { LeafVM } from './home.types';

const RUBRIC_HUE = 32;

/** Ink colors for text sitting ON data-colored blocks (theme-independent). */
export const BLOCK_INK_LIGHT = 'oklch(0.97 0.008 32)';
export const BLOCK_INK_DARK = 'oklch(0.185 0.015 75)';

/**
 * Discoverability → block color: light = discoverable, dark = not.
 * Sequential single-hue ramp (lightness-monotone, hence CVD-safe).
 * The legend gradient in TreemapSection.astro mirrors these endpoints.
 */
export function rateToColor(discoverabilityRate: number): string {
  const undiscoverable = 1 - discoverabilityRate;
  const lightness = 0.94 - undiscoverable * 0.61;
  return `oklch(${lightness.toFixed(3)} 0.06 ${RUBRIC_HUE})`;
}

/** Below this discoverability the block is dark enough to need light ink. */
export function isDarkBlock(discoverabilityRate: number): boolean {
  return 1 - discoverabilityRate > 0.62;
}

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
