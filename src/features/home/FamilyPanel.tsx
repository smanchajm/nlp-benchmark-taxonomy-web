/** Side panel describing the selected family: figures, definition, sub-tasks. */
import { formatShare } from '@/lib/format';

import { familyExploreHref } from './family-vm';
import type { FamilyVM } from './home.types';

interface FamilyPanelProps {
  family: FamilyVM;
}

export default function FamilyPanel({ family }: FamilyPanelProps) {
  return (
    <aside
      aria-label="Selected family"
      aria-live="polite"
      className="flex flex-col gap-3.5 bg-cd-surface p-5 xl:min-h-[560px]"
    >
      <div className="text-[13px] text-cd-text-3">
        Selected family · click a block to change
      </div>
      <div>
        <div className="text-[22px] leading-[1.2] font-bold">{family.label}</div>
        <div className="mt-1 text-[15px] text-cd-text-2">
          {family.count} benchmarks · {formatShare(family.discoverabilityRate)} with a findable
          dataset
        </div>
      </div>
      <p className="m-0 text-[15px] leading-[1.55] text-cd-text-2">{family.description}</p>
      {family.leaves.length > 0 && (
        <div>
          <div className="mb-1.5 text-[13px] text-cd-text-3">Sub-tasks</div>
          <ul className="m-0 list-none border-t border-cd-rule-strong p-0">
            {family.leaves.map((leaf) => (
              <li key={leaf.id} className="border-b border-cd-rule-strong">
                <a
                  href={familyExploreHref(family.id, leaf.id)}
                  className="flex justify-between gap-3 py-[7px] text-[15px] no-underline"
                >
                  <span>{leaf.label}</span>
                  <span className="text-cd-text-2">{leaf.count}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
      <a
        href={familyExploreHref(family.id)}
        className="mt-auto inline-flex min-h-11 items-center justify-center bg-cd-ink px-4 text-center font-bold text-cd-paper no-underline"
      >
        Explore {family.label} benchmarks →
      </a>
    </aside>
  );
}
