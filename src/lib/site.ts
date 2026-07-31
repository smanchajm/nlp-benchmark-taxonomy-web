/** Site-wide identity and outbound links, declared once. */

export const SITE_NAME = 'ClassDex';

export const SITE_TAGLINE = 'The Text Classification Benchmark Registry';

export const SITE_DESCRIPTION =
  'A searchable inventory of text classification benchmarks, organised by a ' +
  'fine-grained task taxonomy and filterable by language, domain, and dataset ' +
  'availability.';

export interface SiteLink {
  id: string;
  label: string;
  /** null while the destination does not exist yet: rendered as "soon". */
  href: string | null;
}

/**
 * Outbound resources. The paper and the dataset are not published yet, so
 * they carry no href — the nav and footer render them as inert "soon"
 * items instead of dead links.
 */
export const SITE_LINKS: SiteLink[] = [
  { id: 'paper', label: 'Paper', href: null },
  { id: 'download', label: 'Download', href: null },
];

export interface Affiliation {
  id: string;
  /** Full institution name, used as the image alt text and link title. */
  name: string;
  /** Typographic wordmark shown until an official asset is available. */
  wordmark: string;
  href: string;
  /**
   * Path to the official logo under `public/`, or null to fall back to the
   * wordmark. Institutional marks are trademarks with brand guidelines:
   * only drop in the file supplied by the institution, never a redraw.
   */
  logo: string | null;
  /** Rendered logo height in px; widths follow the asset's aspect ratio. */
  logoHeight: number;
}

/**
 * Heights differ on purpose: the RALI mark is stacked (portrait) and the
 * UdeM one is a horizontal wordmark, so matching pixel heights would make
 * the RALI lettering read much smaller. These values align the two
 * wordmarks optically instead.
 */
export const RALI: Affiliation = {
  id: 'rali',
  name: 'RALI — Recherche appliquée en linguistique informatique',
  wordmark: 'RALI',
  href: 'https://rali.iro.umontreal.ca/',
  logo: '/logos/rali.svg',
  logoHeight: 42,
};

export const UDEM: Affiliation = {
  id: 'udem',
  name: 'Université de Montréal',
  wordmark: 'Université de Montréal',
  href: 'https://www.umontreal.ca/',
  logo: '/logos/udem.svg',
  logoHeight: 34,
};

export const AFFILIATIONS: Affiliation[] = [RALI, UDEM];
