/**
 * View-model types for the home feature. Derived from the domain types in
 * @/lib/types at build time (see family-vm.ts); everything here must stay
 * JSON-serializable — it crosses the Astro→island boundary as props.
 */

export interface LeafVM {
  id: string;
  label: string;
  count: number;
}

export interface FamilyVM {
  id: string;
  label: string;
  description: string;
  count: number;
  /** Share of the family's benchmarks with a dataset URL, in [0, 1]. */
  discoverabilityRate: number;
  /** Sorted by count, descending. */
  leaves: LeafVM[];
}

/** Block position as fractions of the mosaic area, in [0, 1]. */
export interface BlockRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface FamilyBlock extends FamilyVM {
  rect: BlockRect;
}
