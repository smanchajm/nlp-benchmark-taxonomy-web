/**
 * The family treemap: one toggle button per family, positioned from the
 * pure layout. Renders only; the selection lives in FamilyTreemap.
 */
import { discoverabilityColor } from '@/lib/discoverability';

import type { FamilyBlock } from './home.types';
import { TREEMAP_HEIGHT, TREEMAP_WIDTH } from './treemap-layout';
import { blockPadding, labelFits } from './treemap-style';

interface FamilyMosaicProps {
  blocks: FamilyBlock[];
  selectedId: string | null;
  /** Rendered width in px (0 before the first measure). */
  renderedWidth: number;
  onSelect: (familyId: string) => void;
}

const pct = (fraction: number): string => `${(fraction * 100).toFixed(4)}%`;

export default function FamilyMosaic({
  blocks,
  selectedId,
  renderedWidth,
  onSelect,
}: FamilyMosaicProps) {
  // Block sizes in rendered px, so the label rule holds at every width.
  const width = renderedWidth > 0 ? renderedWidth : TREEMAP_WIDTH;
  const height = (width * TREEMAP_HEIGHT) / TREEMAP_WIDTH;
  return (
    <>
      {blocks.map((block) => {
        const showsLabel = labelFits(block.rect.width * width, block.rect.height * height);
        const selected = block.id === selectedId;
        const color = discoverabilityColor(block.discoverabilityRate);
        return (
          <button
            key={block.id}
            type="button"
            aria-pressed={selected}
            aria-label={`${block.label}, ${block.count} benchmarks`}
            onClick={() => onSelect(block.id)}
            className="absolute m-0 flex cursor-pointer flex-col justify-start gap-0.5 overflow-hidden border-2 border-cd-paper text-left"
            style={{
              left: pct(block.rect.x),
              top: pct(block.rect.y),
              width: pct(block.rect.width),
              height: pct(block.rect.height),
              padding: blockPadding(showsLabel),
              background: color.bg,
              color: color.fg,
              boxShadow: selected ? 'inset 0 0 0 3px var(--cd-ink)' : 'none',
            }}
          >
            {showsLabel && (
              <span className="line-clamp-2 text-[15px] leading-[1.2] font-bold hyphens-auto">
                {block.label}
              </span>
            )}
            <span className="text-sm leading-[1.3] opacity-85">{block.count}</span>
          </button>
        );
      })}
    </>
  );
}
