"""Build the site's typed JSON from the source Parquet and manual taxonomy.

Reads (copied from the resource repository, see data/SOURCE.json):
    data/single_task_benchmark_paper.parquet   one row per benchmark (layers 0-2)
    data/benchmark_status.parquet              link and hub status (layer 3)
    data/manual_taxonomy_tree.json             the task taxonomy
    data/taxonomy_descriptions_en.json         English node descriptions
    data/SOURCE.json                           provenance (data version)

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
import re
from collections import Counter
from pathlib import Path
from typing import Any

import pandas as pd
import pycountry

ROOT = Path(__file__).resolve().parents[1]
PARQUET_PATH = ROOT / "data" / "single_task_benchmark_paper.parquet"
STATUS_PATH = ROOT / "data" / "benchmark_status.parquet"
TAXONOMY_PATH = ROOT / "data" / "manual_taxonomy_tree.json"
DESCRIPTIONS_EN_PATH = ROOT / "data" / "taxonomy_descriptions_en.json"
SOURCE_PATH = ROOT / "data" / "SOURCE.json"
OUT_DIR = ROOT / "src" / "data"

# Synthetic family for rows whose mother_task is 'other' or missing.
# With it, the site presents 26 families (25 named + other).
OTHER_FAMILY = {
    "id": "other",
    "label": "Unassigned",
    # Wording follows the paper: the assignment step has an explicit
    # "other" category for benchmarks that fit no task.
    "description": (
        "Benchmarks that matched no task of the taxonomy: the task assignment "
        "placed them in its explicit other category."
    ),
}

VALID_VENUE_TYPES = {"acl_venue", "acl_journal", "non_acl_venue"}

# Application-domain facet. `thematic_domain` is the curated 12-value
# grouping (no nulls); the fine-grained `domain` column has a 100-value
# long tail and is kept as free text for search only.
THEMATIC_DOMAIN_LABELS = {
    "general": "General",
    "news": "News",
    "politics": "Politics",
    "biomedical": "Biomedical",
    "mental_health": "Mental health",
    "e_commerce": "E-commerce",
    "legal": "Legal",
    "literary": "Literary",
    "education": "Education",
    "scientific": "Scientific",
    "finance": "Finance",
    "other": "Other",
}

# ISO 639-3 → English label. These override the ISO names where the ISO
# wording is awkward on a facet ("Modern Greek (1453-)"); every other code
# is named by pycountry (see language_label).
LANGUAGE_LABELS = {
    # `und`: the abstract does not state the language of the data (paper,
    # layer 1) — not "English by default".
    "und": "Not stated",
    "mul": "Multilingual",
    # Retired ISO 639-3 code (merged into `apc`), absent from pycountry.
    "ajp": "South Levantine Arabic",
    "acm": "Mesopotamian Arabic",
    "aeb": "Tunisian Arabic",
    "afb": "Gulf Arabic",
    "amh": "Amharic",
    "apc": "Levantine Arabic",
    "arb": "Standard Arabic",
    "ars": "Najdi Arabic",
    "ary": "Moroccan Arabic",
    "arz": "Egyptian Arabic",
    "ben": "Bengali",
    "bul": "Bulgarian",
    "cat": "Catalan",
    "ces": "Czech",
    "cmn": "Mandarin",
    "dan": "Danish",
    "deu": "German",
    "ell": "Greek",
    "msa": "Malay",
    "nep": "Nepali",
    "swa": "Swahili",
    "ota": "Ottoman Turkish",
    "eng": "English",
    "est": "Estonian",
    "eus": "Basque",
    "fas": "Persian",
    "fin": "Finnish",
    "fra": "French",
    "grc": "Ancient Greek",
    "guj": "Gujarati",
    "hau": "Hausa",
    "heb": "Hebrew",
    "hin": "Hindi",
    "hrv": "Croatian",
    "ibo": "Igbo",
    "ind": "Indonesian",
    "ita": "Italian",
    "jpn": "Japanese",
    "kan": "Kannada",
    "kor": "Korean",
    "lit": "Lithuanian",
    "ltz": "Luxembourgish",
    "mal": "Malayalam",
    "mar": "Marathi",
    "nld": "Dutch",
    "nno": "Norwegian Nynorsk",
    "nob": "Norwegian Bokmål",
    "nor": "Norwegian",
    "ori": "Odia",
    "pan": "Punjabi",
    "pcm": "Nigerian Pidgin",
    "pol": "Polish",
    "por": "Portuguese",
    "ron": "Romanian",
    "rus": "Russian",
    "slv": "Slovene",
    "spa": "Spanish",
    "srp": "Serbian",
    "swe": "Swedish",
    "swh": "Swahili",
    "tam": "Tamil",
    "tel": "Telugu",
    "tur": "Turkish",
    "ukr": "Ukrainian",
    "urd": "Urdu",
    "yor": "Yoruba",
    "zho": "Chinese",
}


# Venue names. Acronyms follow the paper's venue table (Appendix A.1);
# full names are the venues' official names. `None` = no full name
# recorded, the acronym is shown alone.
VENUES: dict[str, tuple[str, str | None]] = {
    "acl": ("ACL", "Annual Meeting of the Association for Computational Linguistics"),
    "aacl": ("AACL", "Conference of the Asia-Pacific Chapter of the Association for Computational Linguistics"),
    "eacl": ("EACL", "Conference of the European Chapter of the Association for Computational Linguistics"),
    "naacl": ("NAACL", "Conference of the North American Chapter of the Association for Computational Linguistics"),
    "emnlp": ("EMNLP", "Conference on Empirical Methods in Natural Language Processing"),
    "findings": ("Findings", "Findings of the Association for Computational Linguistics"),
    "conll": ("CoNLL", "Conference on Computational Natural Language Learning"),
    "semeval": ("SemEval", "International Workshop on Semantic Evaluation"),
    "starsem": ("*SEM", "Joint Conference on Lexical and Computational Semantics"),
    "wmt": ("WMT", "Conference on Machine Translation"),
    "iwslt": ("IWSLT", "International Conference on Spoken Language Translation"),
    "arabicnlp": ("ArabicNLP", "Arabic Natural Language Processing Conference"),
    "coling": ("COLING", "International Conference on Computational Linguistics"),
    "lrec": ("LREC", "Language Resources and Evaluation Conference"),
    "ijcnlp": ("IJCNLP", "International Joint Conference on Natural Language Processing"),
    "ranlp": ("RANLP", "International Conference on Recent Advances in Natural Language Processing"),
    "alta": ("ALTA", "Annual Workshop of the Australasian Language Technology Association"),
    "amta": ("AMTA", "Conference of the Association for Machine Translation in the Americas"),
    "ccl": ("CCL", "Chinese National Conference on Computational Linguistics"),
    "clicit": ("CLiC-it", "Italian Conference on Computational Linguistics"),
    "eamt": ("EAMT", "Annual Conference of the European Association for Machine Translation"),
    "iwsds": ("IWSDS", "International Workshop on Spoken Dialogue Systems Technology"),
    "jeptalnrecital": ("JEP-TALN-RÉCITAL", "Journées d'Études sur la Parole, Traitement Automatique des Langues Naturelles, Rencontre des Étudiants Chercheurs en Informatique pour le TAL"),
    "konvens": ("KONVENS", "Conference on Natural Language Processing (Konferenz zur Verarbeitung natürlicher Sprache)"),
    "mtsummit": ("MT Summit", "Machine Translation Summit"),
    "nodalida": ("NoDaLiDa", "Nordic Conference on Computational Linguistics"),
    "paclic": ("PACLIC", "Pacific Asia Conference on Language, Information and Computation"),
    "rocling": ("ROCLING", "Conference on Computational Linguistics and Speech Processing"),
    "scil": ("SCiL", "Society for Computation in Linguistics"),
    "aimecon": ("AIMECON", None),
    "tacl": ("TACL", "Transactions of the Association for Computational Linguistics"),
    "cl": ("CL", "Computational Linguistics"),
}

# Events the Anthology files under two venues at once.
JOINT_VENUES: dict[frozenset[str], tuple[str, str]] = {
    frozenset({"lrec", "coling"}): ("LREC-COLING", "Joint International Conference on Computational Linguistics, Language Resources and Evaluation"),
    frozenset({"acl", "ijcnlp"}): ("ACL-IJCNLP", "Annual Meeting of the Association for Computational Linguistics and International Joint Conference on Natural Language Processing"),
    frozenset({"emnlp", "ijcnlp"}): ("EMNLP-IJCNLP", "Conference on Empirical Methods in Natural Language Processing and International Joint Conference on Natural Language Processing"),
    frozenset({"aacl", "ijcnlp"}): ("AACL-IJCNLP", "Conference of the Asia-Pacific Chapter of the Association for Computational Linguistics and International Joint Conference on Natural Language Processing"),
}

# Volume suffix of a new-style Anthology id (2023.acl-long.12) → track.
TRACKS = {
    "long": "Long Papers",
    "short": "Short Papers",
    "srw": "Student Research Workshop",
    "industry": "Industry Track",
    "demo": "System Demonstrations",
    "demos": "System Demonstrations",
}

NEW_STYLE_ID = re.compile(r"^\d{4}\.([a-z]+)-([a-z]+)\.\d+$")

# Evaluation suites and training mixtures recorded in benchmark_status.
SUITES = {
    "in_lmeval": "LM Evaluation Harness",
    "in_helm": "HELM",
    "in_bigbench": "BIG-bench",
    "in_mteb": "MTEB",
    "in_superni": "Super-NaturalInstructions",
    "in_promptsource": "PromptSource",
    "in_flan": "Flan Collection",
}


def language_label(code: str) -> str:
    """English name of an ISO 639 code, never guessed: unknown codes fail."""
    if code in LANGUAGE_LABELS:
        return LANGUAGE_LABELS[code]
    found = (
        pycountry.languages.get(alpha_3=code)
        or pycountry.languages.get(bibliographic=code)
        or pycountry.languages.get(alpha_2=code)
        or pycountry.language_families.get(alpha_3=code)
    )
    if found is None:
        raise KeyError(f"unknown language code {code!r}: add it to LANGUAGE_LABELS")
    # "Oriya (macrolanguage)" → "Oriya"; dated names keep their dates.
    return re.sub(r" \((macrolanguage|individual language)\)$", "", found.name)


def venue_names(venues: list[str], anthology_id: str, year: int) -> tuple[str, str]:
    """(short label for the table, full venue name with year and track)."""
    named = [v for v in venues if v != "ws"]
    workshop = "ws" in venues
    match = NEW_STYLE_ID.match(anthology_id)
    volume, track = match.groups() if match else (None, None)

    if volume == "findings" or named == ["findings"]:
        _, findings = VENUES["findings"]
        host = VENUES.get(track or "", (None, None))[0]
        return "Findings", f"{findings}: {host} {year}" if host else f"{findings} {year}"

    if frozenset(named) in JOINT_VENUES:
        short, full = JOINT_VENUES[frozenset(named)]
    elif named:
        short, full = VENUES[named[0]]  # KeyError = new venue; add it above
    else:
        return "Workshop", f"ACL Anthology workshop {year}"

    long_name = f"{full} ({short}) {year}" if full else f"{short} {year}"
    if track in TRACKS:
        long_name += f", {TRACKS[track]}"
    if workshop:
        long_name += ", workshop volume"
    return short, long_name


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
        dataset_url = none_if_na(row.dataset_url)
        # Layer 3: the extracted link was checked; findable = it still answers.
        alive = bool(row.link_alive) if dataset_url is not None else None
        venue, venue_full = venue_names(as_str_list(row.venues), str(row.anthology_id), int(row.year))
        benchmarks.append(
            {
                "id": row.bibkey,
                "anthologyId": str(row.anthology_id),
                "title": str(row.title),
                "year": int(row.year),
                "authors": as_str_list(row.authors),
                "venue": venue,
                "venueFull": venue_full,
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
                "doi": none_if_na(row.doi),
                "datasetUrl": dataset_url,
                "datasetAlive": alive,
                "codeUrl": none_if_na(row.code_url),
                "onHuggingFace": bool(row.on_hf),
                "hfRepoId": none_if_na(row.hf_repo_id),
                "onPapersWithCode": bool(row.on_pwc),
                "suites": [name for column, name in SUITES.items() if bool(getattr(row, column))],
            }
        )
    benchmarks.sort(key=lambda b: b["id"])
    assert len({b["id"] for b in benchmarks}) == len(benchmarks), "duplicate bibkeys"
    return benchmarks


def is_findable(benchmark: dict[str, Any]) -> bool:
    """A dataset counts as findable when its link was reachable when checked."""
    return benchmark["datasetAlive"] is True


def build_taxonomy(
    tree: dict[str, Any], benchmarks: list[dict[str, Any]], english: dict[str, str]
) -> dict[str, Any]:
    """Source tree + synthetic 'other' family, with aggregated counts and
    English descriptions (the source tree is written in French)."""
    family_counts = Counter(b["familyId"] for b in benchmarks)
    leaf_counts = Counter(b["leafId"] for b in benchmarks)

    def family_node(node: dict[str, Any]) -> dict[str, Any]:
        children = [
            {
                "id": leaf["id"],
                "label": leaf["label"],
                "description": english[leaf["id"]],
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
            "description": english[node["id"]],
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
        "description": english[tree["id"]],
        "count": total,
        "children": families,
    }


def build_stats(
    benchmarks: list[dict[str, Any]], taxonomy: dict[str, Any], source: dict[str, Any]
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

    # Per-family discoverability: share of benchmarks whose dataset link
    # was reachable. discoverableCount is emitted alongside the rate so no
    # count ever has to be derived in the browser.
    discoverable = Counter(b["familyId"] for b in benchmarks if is_findable(b))

    by_family = [
        {
            "familyId": f["id"],
            "label": f["label"],
            "count": f["count"],
            "discoverableCount": discoverable[f["id"]],
            "discoverabilityRate": round(discoverable[f["id"]] / f["count"], 4) if f["count"] else 0.0,
        }
        for f in families
    ]
    by_family.sort(key=lambda f: (-f["count"], f["label"]))

    def labelled(counter: Counter[str], label: Any) -> list[dict[str, Any]]:
        return [
            {"id": key, "label": label(key), "count": count}
            for key, count in sorted(counter.most_common(), key=lambda kv: (-kv[1], kv[0]))
        ]

    by_thematic_domain = labelled(
        Counter(b["thematicDomain"] for b in benchmarks), THEMATIC_DOMAIN_LABELS.__getitem__
    )
    by_language = labelled(
        Counter(lang for b in benchmarks for lang in b["languages"]), language_label
    )

    # A leaf here = an attachment point: named leaves + leafless families.
    # The synthetic 'other' family is not part of the taxonomy proper, so it
    # counts as a family but not as a leaf (26 families / 43 leaves).
    named = [f for f in families if f["id"] != OTHER_FAMILY["id"]]
    leaf_count = sum(len(f["children"]) or 1 for f in named)
    total_discoverable = sum(discoverable.values())
    return {
        "totalBenchmarks": len(benchmarks),
        "totalDiscoverable": total_discoverable,
        "totalNotDiscoverable": len(benchmarks) - total_discoverable,
        "totalWithDatasetLink": sum(1 for b in benchmarks if b["datasetUrl"] is not None),
        "totalWithCodeLink": sum(1 for b in benchmarks if b["codeUrl"] is not None),
        "totalOnHub": sum(1 for b in benchmarks if b["onHuggingFace"] or b["onPapersWithCode"]),
        "unassignedCount": next(f["count"] for f in families if f["id"] == OTHER_FAMILY["id"]),
        "familyCount": len(families),
        "namedFamilyCount": len(named),
        "leafCount": leaf_count,
        "byYear": by_year,
        "byFamily": by_family,
        "byThematicDomain": by_thematic_domain,
        "byLanguage": by_language,
        "source": {
            "repository": source["repository"],
            "commit": source["commit"][:7],
            "updatedOn": source["commitDate"],
            "linksCheckedOn": source["linksCheckedOn"],
            "hubsCheckedOn": source["hubsCheckedOn"],
        },
    }


def write_json(path: Path, payload: Any, *, compact: bool) -> None:
    kwargs = {"separators": (",", ":")} if compact else {"indent": 2}
    path.write_text(
        json.dumps(payload, ensure_ascii=False, **kwargs) + "\n", encoding="utf-8"
    )


def main() -> None:
    papers = pd.read_parquet(PARQUET_PATH)
    status = pd.read_parquet(STATUS_PATH)
    assert status["anthology_id"].is_unique, "status rows are not one per paper"
    df = papers.merge(status, on="anthology_id", how="left", validate="one_to_one")
    assert df["link_alive"].notna().all(), "papers without a status row"
    tree = json.loads(TAXONOMY_PATH.read_text(encoding="utf-8"))
    english = {
        k: v
        for k, v in json.loads(DESCRIPTIONS_EN_PATH.read_text(encoding="utf-8")).items()
        if not k.startswith("_")
    }
    source = json.loads(SOURCE_PATH.read_text(encoding="utf-8"))
    tree_ids = {tree["id"]} | {n["id"] for f in tree["children"] for n in [f, *f["children"]]}
    assert set(english) == tree_ids, (
        f"English descriptions out of sync: missing {sorted(tree_ids - set(english))}, "
        f"unknown {sorted(set(english) - tree_ids)}"
    )

    fam_by_label = {f["label"]: f for f in tree["children"]}
    leaf_by_label = {
        leaf["label"]: (family, leaf)
        for family in tree["children"]
        for leaf in family["children"]
    }

    benchmarks = build_benchmarks(df, fam_by_label, leaf_by_label)
    assert len(benchmarks) == len(df), "rows were lost"
    taxonomy = build_taxonomy(tree, benchmarks, english)
    stats = build_stats(benchmarks, taxonomy, source)

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    write_json(OUT_DIR / "benchmarks.json", benchmarks, compact=True)
    write_json(OUT_DIR / "taxonomy.json", taxonomy, compact=False)
    write_json(OUT_DIR / "stats.json", stats, compact=False)

    overall = stats["totalDiscoverable"] / len(benchmarks)
    print(f"benchmarks : {stats['totalBenchmarks']}")
    print(f"families   : {stats['familyCount']} (incl. '{OTHER_FAMILY['id']}')")
    print(f"leaves     : {stats['leafCount']} (named leaves + leafless families)")
    print(f"years      : {stats['byYear'][0]['year']}–{stats['byYear'][-1]['year']}")
    print(f"domains    : {len(stats['byThematicDomain'])}")
    print(f"languages  : {len(stats['byLanguage'])}")
    print(f"dataset link: {stats['totalWithDatasetLink']}  reachable: {stats['totalDiscoverable']}")
    print(f"discoverability (overall): {overall:.1%}")
    print(f"wrote → {OUT_DIR}")


if __name__ == "__main__":
    main()
