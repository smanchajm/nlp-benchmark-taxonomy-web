/**
 * Interactive family mosaic from Accueil.dc.html: info strip on top,
 * treemap blocks below. Layout comes from computeTreemapLayout (pure D3
 * math); this component only renders and holds the hover selection.
 */
import { useMemo, useState } from 'react';

import { INK_ON_DARK, INK_ON_LIGHT, isDarkSurface, rateToColor } from '@/lib/discoverability';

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
      <div className="flex h-28 flex-col justify-center border-b border-border px-6 py-3.5">
        {hovered === null ? (
          <p className="text-sm text-muted-foreground">
            Survolez un bloc pour voir la description qui distingue cette famille des autres.
          </p>
        ) : (
          <>
            <div className="flex flex-wrap items-baseline gap-x-2.5">
              <span className="font-serif text-[17px] font-semibold">{hovered.label}</span>
              <span className="numeric text-[13px] text-muted-foreground">
                {hovered.count} benchmarks
              </span>
            </div>
            <p className="mt-1 line-clamp-2 max-w-[820px] text-sm leading-[1.45] text-muted-foreground">
              {hovered.description}
            </p>
          </>
        )}
      </div>

      <div ref={areaRef} className="relative w-full pb-[44%]">
        {blocks.map((block) => {
          const typography = blockTypography(
            approxBlockAreaPx(block.rect.width, block.rect.height),
          );
          const leaves = visibleLeaves(
            block.leaves,
            block.rect.width,
            block.rect.height * areaHeight,
          );
          const dark = isDarkSurface(block.discoverabilityRate);
          return (
            <a
              key={block.id}
              href={`/explore?family=${encodeURIComponent(block.id)}`}
              aria-label={`${block.label}, ${block.count} benchmarks`}
              onMouseEnter={() => setHoverId(block.id)}
              onMouseLeave={() => setHoverId((prev) => (prev === block.id ? null : prev))}
              onFocus={() => setHoverId(block.id)}
              onBlur={() => setHoverId((prev) => (prev === block.id ? null : prev))}
              className="absolute block p-[3px]"
              style={{
                left: pct(block.rect.x),
                top: pct(block.rect.y),
                width: pct(block.rect.width),
                height: pct(block.rect.height),
              }}
            >
              <div
                className="h-full w-full overflow-hidden rounded-lg border border-border transition-[border-color,box-shadow] duration-200 hover:border-brand-focus/55 hover:shadow-brand-hover"
                style={{
                  background: rateToColor(block.discoverabilityRate),
                  color: dark ? INK_ON_DARK : INK_ON_LIGHT,
                  padding: typography.padding,
                  fontSize: typography.fontSize,
                }}
              >
                <span className="block truncate font-serif font-medium tracking-tight">
                  {block.label}
                </span>
                <span className="numeric mt-px block text-[0.85em] opacity-65">{block.count}</span>
                {leaves.length > 0 && (
                  <div className="mt-2.5 flex flex-col gap-[3px]">
                    {leaves.map((leaf) => (
                      <div key={leaf.id} className="numeric truncate text-[11.5px] opacity-55">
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
