/**
 * Treemap colour for a task family, from the share of its benchmarks whose
 * dataset is findable (design kit: docs/design/kit/src/lib/discoverability.ts).
 * Sequential ramp in the brand ultramarine (OKLCH hue 270): pale = most
 * findable, deep = few findable. Colours encode data, so they are absolute
 * values and never follow a UI theme.
 */

export interface DiscoverabilityColor {
  bg: string;
  fg: string;
}

export function discoverabilityColor(findableShare: number): DiscoverabilityColor {
  const t = Math.min(1, Math.max(0, 1 - findableShare)); // 0 = all findable, 1 = none
  const L = 0.95 - 0.58 * t;
  const C = 0.03 + 0.15 * t;
  return {
    bg: `oklch(${L.toFixed(3)} ${C.toFixed(3)} 270)`,
    // Text colour switch chosen so every tile stays ≥ 4.5:1.
    fg: t >= 0.63 ? '#FFFFFF' : '#111111',
  };
}

/** Legend gradient matching the ramp. */
export const discoverabilityLegend =
  'linear-gradient(90deg, oklch(0.95 0.03 270), oklch(0.66 0.105 270), oklch(0.37 0.18 270))';
