# AGENTS.md (front)

Web resource presenting an inventory of ~1,312 NLP classification benchmarks,
organized by a hand-built task taxonomy (26 families, 43 leaves, depth 2).
Read-only. No auth, no user writes. Data is frozen between releases.

Read this file fully before writing or modifying code. These are constraints,
not preferences. When a request conflicts with a rule here, flag it instead of
silently breaking the rule.

## Stack (do not substitute without asking)

- Astro, `output: 'static'`, TypeScript strict.
- React only inside interactive islands (treemap, explore view). Everything
  else is `.astro` or `.md`.
- shadcn/ui + Tailwind for React components.
- D3 (`d3-hierarchy`) for the treemap layout, rendered as SVG.
- MiniSearch for client-side filtering.
- Zod for runtime validation of build-time data.
- Deployment: static build → Nginx container → VPS behind Traefik.

## Dev server

Start the dev server in background mode:

    astro dev --background

Manage it with `astro dev stop`, `astro dev status`, `astro dev logs`.

## Data flow (the golden rule)

The source of truth is a Parquet file produced OUTSIDE this repo by a Python
pipeline. It is never read by the browser.

`scripts/build-data.py` reads the Parquet and emits typed JSON into `src/data/`:
- `benchmarks.json` — full list of benchmark records.
- `taxonomy.json` — the 26-family / 43-leaf tree, with discriminant
  descriptions and aggregated counts per node.
- `stats.json` — pre-computed aggregates (per-year growth, per-family
  discoverability rate).

All heavy aggregation happens at build time in Python. The client only filters
and displays. Never compute counts, discoverability rates, or distributions in
the browser — read them from `stats.json` / `taxonomy.json`.

## Architecture rules (non-negotiable)

1. **Feature-based structure, not type-based.** Group by domain under
   `src/features/<feature>/`, not by `hooks/` / `utils/` / `components/` buckets.
   Shared cross-feature code lives in `src/lib/`.

2. **D3 for math, React for DOM.** D3 computes layout (positions, scales) in
   PURE functions with no DOM access and no side effects. React renders the SVG
   declaratively from those positions. NEVER call `d3.select(...).append(...)`
   or mutate SVG nodes inside a `useEffect`. If you reach for `useEffect` to
   draw, stop — the layout belongs in a pure function.

3. **One door to the data.** Everything goes through `src/lib/data-access.ts`,
   which loads and Zod-validates the JSON. No component imports a JSON file
   directly.

4. **URL is the source of truth for explore state.** Filters, selected node,
   selected benchmark live in URL query params. React state derives from the
   URL, never the reverse-duplicated. No parallel local state that can drift.

5. **Strict typing, zero `any`.** Domain types (`Benchmark`, `TaxonomyNode`,
   `Stats`) are defined once in `src/lib/types.ts`, derived from Zod schemas
   where possible so validation and types share one source. `no-explicit-any`
   is an error, not a warning.

6. **Single-responsibility components.** A component that fetches AND filters
   AND renders AND syncs the URL is a defect. Split: hooks hold logic
   (`use-*.ts`), components render. `use-filtered-benchmarks` filters;
   `ResultsTable` only displays.

7. **No `../../../` imports.** Use path aliases: `@/lib`, `@/features`,
   `@/components`.

## Testing

- Vitest on pure functions only: treemap layout, filtering, aggregation helpers.
  Not on rendering.
- If logic can't be tested without a DOM, it's in the wrong place — extract it
  into a pure function.

## Definition of done for any change

- `no-explicit-any` clean, typecheck passes, lint passes.
- New logic lives in a pure function with a Vitest test.
- No direct JSON import; goes through `data-access.ts`.
- Explore-state changes reflected in the URL.
- Matches the structure of `features/taxonomy-index/`.

## Astro reference docs

Full docs: https://docs.astro.build — consult for routing, components,
framework components (React islands), content collections, styling/Tailwind.