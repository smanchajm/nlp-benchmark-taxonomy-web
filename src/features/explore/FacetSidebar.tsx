/** Display-only facet sidebar; selection logic stays in the parent. */
import type { DiscFilter, Facet } from './explore.types';
import type { DiscFacet } from './explore-facets';

interface FacetButtonProps {
  label: string;
  count: number;
  active: boolean;
  onClick: () => void;
}

function FacetButton({ label, count, active, onClick }: FacetButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`flex min-h-8 w-full items-center justify-between gap-2.5 text-left text-[15px] ${
        active ? 'font-semibold text-cd-ink' : 'text-cd-ink'
      }`}
    >
      <span className="truncate">{label}</span>
      <span className="shrink-0 text-sm font-normal text-cd-muted">{count}</span>
    </button>
  );
}

interface FacetGroupProps {
  title: string;
  first?: boolean;
  scroll?: boolean;
  children: React.ReactNode;
}

function FacetGroup({ title, first = false, scroll = false, children }: FacetGroupProps) {
  return (
    <div className={first ? '' : 'border-t border-cd-rule-strong pt-4'}>
      <div className="cd-label mb-1.5">{title}</div>
      <div className={scroll ? 'max-h-[420px] overflow-y-auto' : ''}>{children}</div>
    </div>
  );
}

export interface FacetSidebarProps {
  familyFacets: Facet[];
  leafFacets: Facet[];
  domainFacets: Facet[];
  languageFacets: Facet[];
  discFacets: DiscFacet[];
  totalCount: number;
  familyId: string | null;
  leafId: string | null;
  domainId: string | null;
  langId: string | null;
  disc: DiscFilter;
  onSelectFamily: (id: string | null) => void;
  onSelectLeaf: (id: string | null) => void;
  onSelectDomain: (id: string | null) => void;
  onSelectLanguage: (id: string | null) => void;
  onSelectDisc: (disc: DiscFilter) => void;
}

export default function FacetSidebar({
  familyFacets,
  leafFacets,
  domainFacets,
  languageFacets,
  discFacets,
  totalCount,
  familyId,
  leafId,
  domainId,
  langId,
  disc,
  onSelectFamily,
  onSelectLeaf,
  onSelectDomain,
  onSelectLanguage,
  onSelectDisc,
}: FacetSidebarProps) {
  return (
    <aside
      aria-label="Filters"
      className="flex flex-col gap-5 self-stretch lg:border-r lg:border-cd-rule lg:pr-6"
    >
      <FacetGroup title="Dataset" first>
        {discFacets.map((facet) => (
          <FacetButton
            key={facet.id}
            label={facet.label}
            count={facet.count}
            active={facet.id === disc}
            onClick={() => onSelectDisc(facet.id)}
          />
        ))}
      </FacetGroup>

      <FacetGroup title="Family" scroll>
        <FacetButton
          label="All families"
          count={totalCount}
          active={familyId === null}
          onClick={() => onSelectFamily(null)}
        />
        {familyFacets.map((facet) => (
          <FacetButton
            key={facet.id}
            label={facet.label}
            count={facet.count}
            active={facet.id === familyId}
            onClick={() => onSelectFamily(facet.id === familyId ? null : facet.id)}
          />
        ))}
      </FacetGroup>

      {leafFacets.length > 0 && (
        <FacetGroup title="Sub-task">
          {leafFacets.map((facet) => (
            <FacetButton
              key={facet.id}
              label={facet.label}
              count={facet.count}
              active={facet.id === leafId}
              onClick={() => onSelectLeaf(facet.id === leafId ? null : facet.id)}
            />
          ))}
        </FacetGroup>
      )}

      <FacetGroup title="Language" scroll>
        {languageFacets.map((facet) => (
          <FacetButton
            key={facet.id}
            label={facet.label}
            count={facet.count}
            active={facet.id === langId}
            onClick={() => onSelectLanguage(facet.id === langId ? null : facet.id)}
          />
        ))}
      </FacetGroup>

      <FacetGroup title="Application domain" scroll>
        {domainFacets.map((facet) => (
          <FacetButton
            key={facet.id}
            label={facet.label}
            count={facet.count}
            active={facet.id === domainId}
            onClick={() => onSelectDomain(facet.id === domainId ? null : facet.id)}
          />
        ))}
      </FacetGroup>
    </aside>
  );
}
