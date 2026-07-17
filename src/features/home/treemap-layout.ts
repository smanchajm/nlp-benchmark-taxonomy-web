/**
 * Pure treemap layout: family view-models in, positioned blocks out.
 * D3 computes the math on a virtual canvas; positions are returned as
 * fractions of the area so the DOM can render with percentages.
 * No DOM access, no side effects — React renders from the result.
 */
import { hierarchy, treemap, treemapSquarify } from 'd3-hierarchy';

import type { FamilyBlock, FamilyVM } from './home.types';

/** Virtual canvas matching the mosaic's rendered aspect ratio (100 : 44). */
export const TREEMAP_WIDTH = 1000;
export const TREEMAP_HEIGHT = 440;

interface LayoutDatum {
  vm: FamilyVM | null;
  children: LayoutDatum[];
}

export function computeTreemapLayout(
  families: readonly FamilyVM[],
  width: number = TREEMAP_WIDTH,
  height: number = TREEMAP_HEIGHT,
): FamilyBlock[] {
  if (families.length === 0) return [];

  const rootDatum: LayoutDatum = {
    vm: null,
    children: families.map((vm) => ({ vm, children: [] })),
  };
  const root = treemap<LayoutDatum>().size([width, height]).tile(treemapSquarify)(
    hierarchy(rootDatum)
      .sum((d) => d.vm?.count ?? 0)
      .sort((a, b) => (b.value ?? 0) - (a.value ?? 0)),
  );

  return (root.children ?? []).flatMap((node) => {
    if (node.data.vm === null) return [];
    return [
      {
        ...node.data.vm,
        rect: {
          x: node.x0 / width,
          y: node.y0 / height,
          width: (node.x1 - node.x0) / width,
          height: (node.y1 - node.y0) / height,
        },
      },
    ];
  });
}
