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
      className={`flex w-full items-center justify-between gap-2.5 border-b border-border/60 px-3.5 py-2 text-left text-[13.5px] transition-colors last:border-b-0 ${
        active
          ? 'bg-brand-wash font-semibold text-brand-strong'
          : 'text-foreground hover:bg-accent'
      }`}
    >
      <span className="truncate">{label}</span>
      <span className="numeric shrink-0 opacity-60">{count}</span>
    </button>
  );
}

interface FacetGroupProps {
  title: string;
  scroll?: boolean;
  children: React.ReactNode;
}

function FacetGroup({ title, scroll = false, children }: FacetGroupProps) {
  return (
    <div>
      <div className="mb-2 text-[12.5px] font-semibold text-muted-foreground">{title}</div>
      <div
        className={`overflow-hidden rounded-xl border border-border bg-card shadow-soft ${
          scroll ? 'max-h-[420px] overflow-y-auto' : ''
        }`}
      >
        {children}
      </div>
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
    <aside className="flex flex-col gap-5 lg:sticky lg:top-[88px]">
      <FacetGroup title="famille" scroll>
        <FacetButton
          label="toutes les familles"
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
        <FacetGroup title="feuille">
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

      <FacetGroup title="domaine d'application" scroll>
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

      <FacetGroup title="langue" scroll>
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

      <FacetGroup title="découvrabilité">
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
    </aside>
  );
}
