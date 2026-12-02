/**
 * Interactive family overview: the mosaic on the left, the selected
 * family's panel on the right. Holds only the selection (the largest
 * family to start with); layout comes from computeTreemapLayout.
 */
import { useMemo, useState } from 'react';

import FamilyMosaic from './FamilyMosaic';
import FamilyPanel from './FamilyPanel';
import type { FamilyVM } from './home.types';
import { computeTreemapLayout } from './treemap-layout';
import { useElementSize } from './use-element-size';

interface FamilyTreemapProps {
  /** Largest first (see buildFamilyVMs). */
  families: FamilyVM[];
}

export default function FamilyTreemap({ families }: FamilyTreemapProps) {
  const [selectedId, setSelectedId] = useState<string | null>(families[0]?.id ?? null);
  const [areaRef, areaSize] = useElementSize<HTMLDivElement>();

  const blocks = useMemo(() => computeTreemapLayout(families), [families]);
  const selected = families.find((family) => family.id === selectedId) ?? families[0];

  return (
    <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,876px)_minmax(0,1fr)]">
      <div ref={areaRef} className="relative aspect-[876/560] w-full">
        <FamilyMosaic
          blocks={blocks}
          selectedId={selected?.id ?? null}
          renderedWidth={areaSize.width}
          onSelect={setSelectedId}
        />
      </div>
      {selected !== undefined && <FamilyPanel family={selected} />}
    </div>
  );
}
