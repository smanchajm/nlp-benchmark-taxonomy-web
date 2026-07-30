/**
 * Shared visual encoding of discoverability (home treemap blocks, explore
 * status pills, legends). Sequential single-hue ramp on the brand blue:
 * light = discoverable, dark = not. Colors are absolute oklch values —
 * they encode data and must not flip with the UI theme, which is why they
 * do not reference token variables. Values come from the Claude Design mocks.
 */

const BRAND_HUE = 255;

/** Ink colors for text sitting ON data-colored surfaces (theme-independent). */
export const INK_ON_DARK = 'oklch(0.97 0.012 255)';
export const INK_ON_LIGHT = 'oklch(0.16 0.015 260)';

/** Discoverability rate → surface color (lightness-monotone, CVD-safe). */
export function rateToColor(discoverabilityRate: number): string {
  const undiscoverable = 1 - discoverabilityRate;
  const lightness = 0.94 - undiscoverable * 0.61;
  return `oklch(${lightness.toFixed(3)} 0.06 ${BRAND_HUE})`;
}

/** Below ~38% discoverability the surface is dark enough to need light ink. */
export function isDarkSurface(discoverabilityRate: number): boolean {
  return 1 - discoverabilityRate > 0.62;
}
