"""Build the site's typed JSON from the source Parquet and manual taxonomy.

Reads:
    data/single_task_benchmark_paper.parquet
    data/manual_taxonomy_tree.json

Emits (matching the Zod schemas in src/lib/types.ts):
    src/data/benchmarks.json
    src/data/taxonomy.json
    src/data/stats.json

ALL aggregation (per-node counts, per-year growth, per-family
discoverability rate) happens here. The browser only filters and displays.

Run: uv run python scripts/build-data.py
"""

from __future__ import annotations

import json
from collections import Counter
from pathlib import Path
from typing import Any

import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
PARQUET_PATH = ROOT / "data" / "single_task_benchmark_paper.parquet"
TAXONOMY_PATH = ROOT / "data" / "manual_taxonomy_tree.json"
OUT_DIR = ROOT / "src" / "data"

# Leaf labels that were merged/renamed in the manual taxonomy after the
# Parquet was produced. Maps parquet `task` label -> taxonomy leaf label.
TASK_ALIASES = {
    # Folded into merge_0001 "Harm Intent", whose description explicitly
    # covers norm-based respect violations.
    "Norm-Based Harm Assessment": "Harm Intent",
}

# Synthetic family for rows whose mother_task is 'other' or missing.
# With it, the site presents 26 families (25 named + other).
OTHER_FAMILY = {
    "id": "other",
    "label": "Other",
    "description": (
        "Benchmarks that could not be assigned to a taxonomy family "
        "(mother task marked 'other' or missing in the source data)."
    ),
}

VALID_VENUE_TYPES = {"acl_venue", "acl_journal", "non_acl_venue"}

# Application-domain facet. `thematic_domain` is the curated 12-value
# grouping (no nulls); the fine-grained `domain` column has a 100-value
# long tail and is kept as free text for search only.
THEMATIC_DOMAIN_LABELS = {
    "general": "généraliste",
    "news": "presse",
    "politics": "politique",
    "biomedical": "biomédical",
    "mental_health": "santé mentale",
    "e_commerce": "e-commerce",
    "legal": "juridique",
    "literary": "littéraire",
    "education": "éducation",
    "scientific": "scientifique",
    "finance": "finance",
    "other": "autre",
}

# ISO 639-3 → French label for the codes that actually occur; anything
# missing falls back to the upper-cased code.
LANGUAGE_LABELS = {
    "und": "non précisée",
    "mul": "multilingue",
    "acm": "arabe mésopotamien",
    "aeb": "arabe tunisien",
    "afb": "arabe du Golfe",
    "amh": "amharique",
    "apc": "arabe levantin",
    "arb": "arabe standard",
    "ars": "arabe najdi",
    "ary": "arabe marocain",
    "arz": "arabe égyptien",
    "ben": "bengali",
    "bul": "bulgare",
    "cat": "catalan",
    "ces": "tchèque",
    "cmn": "mandarin",
    "dan": "danois",
    "deu": "allemand",
    "ell": "grec moderne",
    "eng": "anglais",
    "est": "estonien",
    "eus": "basque",
    "fas": "persan",
    "fin": "finnois",
    "fra": "français",
    "grc": "grec ancien",
    "guj": "goudjrati",
    "hau": "haoussa",
    "heb": "hébreu",
    "hin": "hindi",
    "hrv": "croate",
    "ibo": "igbo",
    "ind": "indonésien",
    "ita": "italien",
    "jpn": "japonais",
    "kan": "kannada",
    "kor": "coréen",
    "lit": "lituanien",
    "ltz": "luxembourgeois",
    "mal": "malayalam",
    "mar": "marathe",
    "nld": "néerlandais",
    "nno": "norvégien (nynorsk)",
    "nob": "norvégien (bokmål)",
    "nor": "norvégien",
    "ori": "odia",
    "pan": "pendjabi",
    "pcm": "pidgin nigérian",
    "pol": "polonais",
    "por": "portugais",
    "ron": "roumain",
    "rus": "russe",
    "slv": "slovène",
    "spa": "espagnol",
    "srp": "serbe",
    "swe": "suédois",
    "swh": "swahili",
    "tam": "tamoul",
    "tel": "télougou",
    "tur": "turc",
    "ukr": "ukrainien",
    "urd": "ourdou",
    "yor": "yoruba",
    "zho": "chinois",
}


def none_if_na(value: Any) -> Any:
    """Normalize pandas missing values (NaN/NA/None) to None."""
    return None if value is None or pd.isna(value) else value


def as_str_list(value: Any) -> list[str]:
    """Normalize an array-valued cell (numpy array or None) to list[str]."""
    return [] if value is None else [str(v) for v in value]


def resolve_node(
    row: Any,
    fam_by_label: dict[str, dict[str, Any]],
    leaf_by_label: dict[str, tuple[dict[str, Any], dict[str, Any]]],
) -> tuple[str, str]:
    """Return (family_id, leaf_id) for a parquet row.

    leaf_id is the deepest taxonomy node: a real leaf when the family has
    children, the family itself otherwise (leafless families act as their
    own leaf). Unassignable rows go to the synthetic 'other' family.
    """
    mother = none_if_na(row.mother_task)
    task = none_if_na(row.task)
    task = TASK_ALIASES.get(task, task)

    if mother is None or mother == "other":
        assert task is None, f"{row.bibkey}: task {task!r} but no family"
        return OTHER_FAMILY["id"], OTHER_FAMILY["id"]

    family = fam_by_label[mother]  # KeyError = data drift; fail loudly
    if not family["children"]:
        # Leafless family: the parquet repeats the family label in `task`.
        assert task in (None, mother), f"{row.bibkey}: unexpected task {task!r} under leafless {mother!r}"
        return family["id"], family["id"]

    assert task is not None, f"{row.bibkey}: family {mother!r} has leaves but task is missing"
    leaf_family, leaf = leaf_by_label[task]  # KeyError = data drift; fail loudly
    assert leaf_family["id"] == family["id"], (
        f"{row.bibkey}: leaf {task!r} belongs to {leaf_family['label']!r}, not {mother!r}"
    )
    return family["id"], leaf["id"]


def build_benchmarks(
    df: pd.DataFrame,
    fam_by_label: dict[str, dict[str, Any]],
    leaf_by_label: dict[str, tuple[dict[str, Any], dict[str, Any]]],
) -> list[dict[str, Any]]:
    benchmarks: list[dict[str, Any]] = []
    for row in df.itertuples(index=False):
        family_id, leaf_id = resolve_node(row, fam_by_label, leaf_by_label)
        venue_type = row.venue_type
        assert venue_type in VALID_VENUE_TYPES, f"{row.bibkey}: bad venue_type {venue_type!r}"
        cited = none_if_na(row.numcitedby)
        thematic = none_if_na(row.thematic_domain)
        assert thematic in THEMATIC_DOMAIN_LABELS, f"{row.bibkey}: unknown domain {thematic!r}"
        benchmarks.append(
            {
                "id": row.bibkey,
                "title": str(row.title),
                "year": int(row.year),
                "authors": as_str_list(row.authors),
                "venues": as_str_list(row.venues),
                "venueType": venue_type,
                "languages": as_str_list(row.benchmark_languages),
                "familyId": family_id,
                "leafId": leaf_id,
                "taskDescription": none_if_na(row.paraphrase_task),
                "domainDescription": none_if_na(row.paraphrase_domain),
                "thematicDomain": thematic,
                "domain": none_if_na(row.domain),
                "citedBy": None if cited is None else int(cited),
                "url": none_if_na(row.url),
                "pdfUrl": none_if_na(row.pdf_url),
                "datasetUrl": none_if_na(row.dataset_url),
                "codeUrl": none_if_na(row.code_url),
            }
        )
    benchmarks.sort(key=lambda b: b["id"])
    assert len({b["id"] for b in benchmarks}) == len(benchmarks), "duplicate bibkeys"
    return benchmarks


def build_taxonomy(
    tree: dict[str, Any], benchmarks: list[dict[str, Any]]
) -> dict[str, Any]:
    """Source tree + synthetic 'other' family, with aggregated counts."""
    family_counts = Counter(b["familyId"] for b in benchmarks)
    leaf_counts = Counter(b["leafId"] for b in benchmarks)

    def family_node(node: dict[str, Any]) -> dict[str, Any]:
        children = [
            {
                "id": leaf["id"],
                "label": leaf["label"],
                "description": leaf["description"],
                "count": leaf_counts[leaf["id"]],
                "children": [],
            }
            for leaf in node["children"]
        ]
        count = family_counts[node["id"]]
        assert not children or sum(c["count"] for c in children) == count, (
            f"{node['label']}: leaf counts do not sum to family count"
        )
        return {
            "id": node["id"],
            "label": node["label"],
            "description": node["description"],
            "count": count,
            "children": children,
        }

    families = [family_node(f) for f in tree["children"]]
    families.append({**OTHER_FAMILY, "count": family_counts[OTHER_FAMILY["id"]], "children": []})
    total = len(benchmarks)
    assert sum(f["count"] for f in families) == total, "family counts do not sum to total"
    return {
        "id": tree["id"],
        "label": tree["label"],
        "description": tree["description"],
        "count": total,
        "children": families,
    }


def build_stats(
    benchmarks: list[dict[str, Any]], taxonomy: dict[str, Any]
) -> dict[str, Any]:
    families = taxonomy["children"]

    # Per-year growth over a contiguous range (gap years get count 0).
    year_counts = Counter(b["year"] for b in benchmarks)
    by_year = []
    cumulative = 0
    for year in range(min(year_counts), max(year_counts) + 1):
        count = year_counts.get(year, 0)
        cumulative += count
        by_year.append({"year": year, "count": count, "cumulative": cumulative})

    # Per-family discoverability: share of benchmarks with a dataset URL.
    # discoverableCount is emitted alongside the rate so facet counts in the
    # explore view never have to be derived in the browser.
    discoverable = Counter(b["familyId"] for b in benchmarks if b["datasetUrl"] is not None)

    # Explore facet counts are scoped to the selected family, so every
    # breakdown is emitted per family as well as globally. A benchmark can
    # carry several languages, hence language counts sum above the total.
    domain_by_family: dict[str, Counter[str]] = {}
    language_by_family: dict[str, Counter[str]] = {}
    for b in benchmarks:
        domain_by_family.setdefault(b["familyId"], Counter())[b["thematicDomain"]] += 1
        language_by_family.setdefault(b["familyId"], Counter()).update(b["languages"])

    by_family = [
        {
            "familyId": f["id"],
            "label": f["label"],
            "count": f["count"],
            "discoverableCount": discoverable[f["id"]],
            "discoverabilityRate": round(discoverable[f["id"]] / f["count"], 4) if f["count"] else 0.0,
            "byThematicDomain": dict(domain_by_family.get(f["id"], Counter()).most_common()),
            "byLanguage": dict(language_by_family.get(f["id"], Counter()).most_common()),
        }
        for f in families
    ]
    by_family.sort(key=lambda f: (-f["count"], f["label"]))

    def labelled(counter: Counter[str], labels: dict[str, str]) -> list[dict[str, Any]]:
        return [
            {"id": key, "label": labels.get(key, key.upper()), "count": count}
            for key, count in sorted(counter.most_common(), key=lambda kv: (-kv[1], kv[0]))
        ]

    by_thematic_domain = labelled(
        Counter(b["thematicDomain"] for b in benchmarks), THEMATIC_DOMAIN_LABELS
    )
    by_language = labelled(
        Counter(lang for b in benchmarks for lang in b["languages"]), LANGUAGE_LABELS
    )

    # A leaf here = an attachment point: named leaves + leafless families.
    # The synthetic 'other' family is not part of the taxonomy proper, so it
    # counts as a family but not as a leaf (26 families / 43 leaves).
    leaf_count = sum(
        len(f["children"]) or 1 for f in families if f["id"] != OTHER_FAMILY["id"]
    )
    return {
        "totalBenchmarks": len(benchmarks),
        "totalDiscoverable": sum(discoverable.values()),
        "familyCount": len(families),
        "leafCount": leaf_count,
        "byYear": by_year,
        "byFamily": by_family,
        "byThematicDomain": by_thematic_domain,
        "byLanguage": by_language,
    }


def write_json(path: Path, payload: Any, *, compact: bool) -> None:
    kwargs = {"separators": (",", ":")} if compact else {"indent": 2}
    path.write_text(
        json.dumps(payload, ensure_ascii=False, **kwargs) + "\n", encoding="utf-8"
    )


def main() -> None:
    df = pd.read_parquet(PARQUET_PATH)
    tree = json.loads(TAXONOMY_PATH.read_text(encoding="utf-8"))

    fam_by_label = {f["label"]: f for f in tree["children"]}
    leaf_by_label = {
        leaf["label"]: (family, leaf)
        for family in tree["children"]
        for leaf in family["children"]
    }

    benchmarks = build_benchmarks(df, fam_by_label, leaf_by_label)
    assert len(benchmarks) == len(df), "rows were lost"
    taxonomy = build_taxonomy(tree, benchmarks)
    stats = build_stats(benchmarks, taxonomy)

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    write_json(OUT_DIR / "benchmarks.json", benchmarks, compact=True)
    write_json(OUT_DIR / "taxonomy.json", taxonomy, compact=False)
    write_json(OUT_DIR / "stats.json", stats, compact=False)

    overall = sum(1 for b in benchmarks if b["datasetUrl"] is not None) / len(benchmarks)
    print(f"benchmarks : {stats['totalBenchmarks']}")
    print(f"families   : {stats['familyCount']} (incl. '{OTHER_FAMILY['id']}')")
    print(f"leaves     : {stats['leafCount']} (named leaves + leafless families)")
    print(f"years      : {stats['byYear'][0]['year']}–{stats['byYear'][-1]['year']}")
    print(f"domains    : {len(stats['byThematicDomain'])}")
    print(f"languages  : {len(stats['byLanguage'])}")
    print(f"discoverability (overall): {overall:.1%}")
    print(f"wrote → {OUT_DIR}")


if __name__ == "__main__":
    main()
