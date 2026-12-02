/**
 * Display-only filter column: multi-select checkbox lists. Selection lives
 * in the URL (the parent passes it down and receives toggles); the only
 * local state here is which disclosures are open, which is not part of
 * the explore state.
 */
import { useId, useState, type ReactNode } from 'react';

import type { DatasetStatus, Facet, FamilyFacet } from './explore.types';
import { viewFamilyList, type DatasetFacet } from './explore-facets';

interface CheckRowProps {
  label: string;
  count: number;
  checked: boolean;
  onToggle: () => void;
  nested?: boolean;
}

function CheckRow({ label, count, checked, onToggle, nested = false }: CheckRowProps) {
  return (
    <label
      className={`flex min-h-8 cursor-pointer items-center gap-2.5 text-[15px] text-cd-ink ${
        nested ? 'pl-[25px]' : ''
      }`}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={onToggle}
        className="m-0 size-[15px] shrink-0"
      />
      <span className={`min-w-0 flex-1 truncate ${nested ? 'cd-subtask' : ''}`} title={label}>
        {label}
      </span>
      <span className="shrink-0 text-sm text-cd-muted">{count.toLocaleString('en-US')}</span>
    </label>
  );
}

function FacetFieldset({
  legend,
  aside,
  first = false,
  children,
}: {
  legend: string;
  aside?: ReactNode;
  first?: boolean;
  children: ReactNode;
}) {
  return (
    <fieldset className={`m-0 border-0 p-0 ${first ? '' : 'border-t border-cd-rule-strong pt-4'}`}>
      <legend className="cd-label float-left mb-1.5 flex w-full justify-between p-0">
        <span>{legend}</span>
        {aside}
      </legend>
      <div className="clear-both flex flex-col">{children}</div>
    </fieldset>
  );
}

function Disclosure({
  title,
  selectedCount,
  children,
}: {
  title: string;
  selectedCount: number;
  children: ReactNode;
}) {
  // Opened by the reader, or forced open while it holds a selection so an
  // active filter is never hidden.
  const [userOpen, setUserOpen] = useState<boolean | null>(null);
  const open = userOpen ?? selectedCount > 0;
  const panelId = useId();
  return (
    <div className="border-b border-cd-rule-strong">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setUserOpen(!open)}
        className="flex min-h-11 w-full items-center justify-between text-left text-sm font-semibold text-cd-ink"
      >
        <span>
          {title}
          {selectedCount > 0 && (
            <span className="font-normal text-cd-muted"> · {selectedCount} selected</span>
          )}
        </span>
        <span aria-hidden="true">{open ? '−' : '+'}</span>
      </button>
      <div id={panelId} hidden={!open} className="max-h-80 overflow-y-auto pb-3">
        {children}
      </div>
    </div>
  );
}

export interface FacetSidebarProps {
  datasetFacets: DatasetFacet[];
  familyFacets: FamilyFacet[];
  languageFacets: Facet[];
  domainFacets: Facet[];
  yearFacets: Facet[];
  dataset: readonly DatasetStatus[];
  families: readonly string[];
  leaves: readonly string[];
  languages: readonly string[];
  domains: readonly string[];
  years: readonly number[];
  onToggleDataset: (value: DatasetStatus) => void;
  onToggleFamily: (id: string) => void;
  onToggleLeaf: (id: string) => void;
  onToggleLanguage: (id: string) => void;
  onToggleDomain: (id: string) => void;
  onToggleYear: (year: number) => void;
}

export default function FacetSidebar(props: FacetSidebarProps) {
  const { families, leaves } = props;
  const [showAllFamilies, setShowAllFamilies] = useState(false);
  const familyList = viewFamilyList(props.familyFacets, families, showAllFamilies);

  return (
    <aside
      aria-label="Filters"
      className="flex flex-col gap-5 self-stretch text-[15px] lg:border-r lg:border-cd-rule lg:pr-6"
    >
      <FacetFieldset legend="Dataset" first>
        {props.datasetFacets.map((facet) => (
          <CheckRow
            key={facet.id}
            label={facet.label}
            count={facet.count}
            checked={props.dataset.includes(facet.id)}
            onToggle={() => props.onToggleDataset(facet.id)}
          />
        ))}
      </FacetFieldset>

      <FacetFieldset
        legend="Family"
        aside={<span className="font-normal text-cd-muted">{familyList.namedCount}</span>}
      >
        {familyList.shown.map((family) => {
          const checked = families.includes(family.id);
          // Sub-tasks unfold under a checked family, or when one of them is
          // selected on its own (e.g. from a home-page link).
          const showLeaves = checked || family.leaves.some((leaf) => leaves.includes(leaf.id));
          return (
            <div key={family.id} className="flex flex-col">
              <CheckRow
                label={family.label}
                count={family.count}
                checked={checked}
                onToggle={() => props.onToggleFamily(family.id)}
              />
              {showLeaves &&
                family.leaves.map((leaf) => (
                  <CheckRow
                    key={leaf.id}
                    nested
                    label={leaf.label}
                    count={leaf.count}
                    checked={leaves.includes(leaf.id)}
                    onToggle={() => props.onToggleLeaf(leaf.id)}
                  />
                ))}
            </div>
          );
        })}
        {familyList.hiddenNamed > 0 && familyList.canCollapse && (
          <button
            type="button"
            aria-expanded={familyList.expanded}
            onClick={() => setShowAllFamilies(!familyList.expanded)}
            className="cd-link-button mt-1 self-start py-1.5 text-left"
          >
            {familyList.expanded
              ? '− Show fewer families'
              : `+ ${familyList.hiddenNamed} more families${
                  familyList.hasHiddenUnassigned ? ' and Unassigned' : ''
                }`}
          </button>
        )}
      </FacetFieldset>

      <div className="flex flex-col border-t border-cd-rule-strong">
        <Disclosure title="Language" selectedCount={props.languages.length}>
          {props.languageFacets.map((facet) => (
            <CheckRow
              key={facet.id}
              label={facet.label}
              count={facet.count}
              checked={props.languages.includes(facet.id)}
              onToggle={() => props.onToggleLanguage(facet.id)}
            />
          ))}
        </Disclosure>
        <Disclosure title="Application domain" selectedCount={props.domains.length}>
          {props.domainFacets.map((facet) => (
            <CheckRow
              key={facet.id}
              label={facet.label}
              count={facet.count}
              checked={props.domains.includes(facet.id)}
              onToggle={() => props.onToggleDomain(facet.id)}
            />
          ))}
        </Disclosure>
        <Disclosure title="Year" selectedCount={props.years.length}>
          {props.yearFacets.map((facet) => (
            <CheckRow
              key={facet.id}
              label={facet.label}
              count={facet.count}
              checked={props.years.includes(Number(facet.id))}
              onToggle={() => props.onToggleYear(Number(facet.id))}
            />
          ))}
        </Disclosure>
      </div>
    </aside>
  );
}
