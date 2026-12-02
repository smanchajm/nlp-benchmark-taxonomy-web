/**
 * Interactive family mosaic: info strip on top, treemap blocks below.
 * Layout comes from computeTreemapLayout (pure D3 math); this component
 * only renders and holds the hover selection.
 */
import { useMemo, useState } from 'react';

import { discoverabilityColor } from '@/lib/discoverability';

import type { FamilyVM } from './home.types';
import { computeTreemapLayout } from './treemap-layout';
import { approxBlockAreaPx, blockTypography, visibleLeaves } from './treemap-style';
import { useElementSize } from './use-element-size';

interface FamilyTreemapProps {
  families: FamilyVM[];
}

const pct = (fraction: number): string => `${(fraction * 100).toFixed(4)}%`;

/** Height assumed for leaf-fit before the first ResizeObserver measure. */
const FALLBACK_AREA_HEIGHT = 400;

export default function FamilyTreemap({ families }: FamilyTreemapProps) {
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [areaRef, areaSize] = useElementSize<HTMLDivElement>();

  const blocks = useMemo(() => computeTreemapLayout(families), [families]);
  const hovered = hoverId === null ? null : (families.find((f) => f.id === hoverId) ?? null);
  const areaHeight = areaSize.height > 0 ? areaSize.height : FALLBACK_AREA_HEIGHT;

  return (
    <>
      <div className="flex h-28 flex-col justify-center bg-cd-surface px-5 py-3.5">
        {hovered === null ? (
          <p className="m-0 text-[15px] text-cd-muted">
            Hover a block to read what sets this family apart from its neighbours.
          </p>
        ) : (
          <>
            <div className="flex flex-wrap items-baseline gap-x-2.5">
              <span className="text-[17px] font-bold">{hovered.label}</span>
              <span className="text-sm text-cd-text-3">
                {hovered.count} benchmarks
              </span>
            </div>
            <p className="mt-1 mb-0 line-clamp-2 max-w-[820px] text-[15px] leading-[1.45] text-cd-text-2">
              {hovered.description}
            </p>
          </>
        )}
      </div>

      <div ref={areaRef} className="relative mt-0 w-full pb-[44%]">
        {blocks.map((block) => {
          const typography = blockTypography(
            approxBlockAreaPx(block.rect.width, block.rect.height),
          );
          const leaves = visibleLeaves(
            block.leaves,
            block.rect.width,
            block.rect.height * areaHeight,
          );
          const color = discoverabilityColor(block.discoverabilityRate);
          return (
            <a
              key={block.id}
              href={`/explore?family=${encodeURIComponent(block.id)}`}
              aria-label={`${block.label}, ${block.count} benchmarks`}
              onMouseEnter={() => setHoverId(block.id)}
              onMouseLeave={() => setHoverId((prev) => (prev === block.id ? null : prev))}
              onFocus={() => setHoverId(block.id)}
              onBlur={() => setHoverId((prev) => (prev === block.id ? null : prev))}
              className="absolute block border-2 border-cd-paper text-inherit no-underline"
              style={{
                left: pct(block.rect.x),
                top: pct(block.rect.y),
                width: pct(block.rect.width),
                height: pct(block.rect.height),
              }}
            >
              <div
                className="h-full w-full overflow-hidden hover:shadow-[inset_0_0_0_3px_var(--cd-ink)]"
                style={{
                  background: color.bg,
                  color: color.fg,
                  padding: typography.padding,
                  fontSize: typography.fontSize,
                }}
              >
                <span className="block truncate leading-tight font-bold">
                  {block.label}
                </span>
                <span className="mt-0.5 block text-[0.9em] opacity-85">{block.count}</span>
                {leaves.length > 0 && (
                  <div className="mt-2.5 flex flex-col gap-[3px]">
                    {leaves.map((leaf) => (
                      <div key={leaf.id} className="truncate text-[12px] opacity-80">
                        {leaf.label} · {leaf.count}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </a>
          );
        })}
      </div>
    </>
  );
}
