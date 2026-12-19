"""Genera el manifiesto estático de Santa's Data Lab desde los fixtures existentes."""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path


ROOT = Path(__file__).resolve().parents[2]
FIXTURES = ROOT / "src" / "widget" / "test" / "answers"
OUTPUT = ROOT / "slides" / "santas-data-lab.json"

ENGLISH_QUESTIONS = {
    "Q1": "How did revenue evolve month by month in 2025?",
    "Q2": "Compare 2025 revenue by region.",
    "Q3": "Break down each region's revenue by product.",
    "Q4": "What share of revenue does each product have?",
    "Q5": "How did each region's margin percentage evolve month by month?",
    "Q6": "What sales will we have in 2027?",
}


def parse_fixture(path: Path) -> dict:
    source = path.read_text(encoding="utf-8")
    match = re.match(r"^# ([^\n]+)\n\n(.*?)\n\n```json\n(.*?)\n```", source, re.DOTALL)
    if match:
        fixture_question, answer, chart_source = match.groups()
        chart = json.loads(chart_source)
    else:
        heading = re.match(r"^# ([^\n]+)", source)
        if not heading:
            raise ValueError(f"{path}: falta el encabezado")
        fixture_question = heading.group(1)
        answer = source.split("\n\n", 1)[1].strip()
        chart = None
    return {
        "fixture_question": fixture_question,
        "answer": answer,
        "chart": chart,
    }


def build_manifest() -> dict:
    missions = {}
    for mission_id in ENGLISH_QUESTIONS:
        fixture = parse_fixture(FIXTURES / f"{mission_id}.md")
        missions[mission_id] = {
            "id": mission_id,
            "english_question": ENGLISH_QUESTIONS[mission_id],
            **fixture,
        }
    return {"version": 1, "missions": missions}


def render_manifest() -> str:
    manifest = build_manifest()
    return json.dumps(manifest, ensure_ascii=False, indent=2) + "\n"


def main() -> int:
    rendered = render_manifest()
    if "--check" in sys.argv[1:]:
        if not OUTPUT.exists():
            print(f"Manifiesto desactualizado: falta {OUTPUT.relative_to(ROOT)}", file=sys.stderr)
            return 1
        current = OUTPUT.read_text(encoding="utf-8")
        if current != rendered:
            print(f"Manifiesto desactualizado: ejecuta {Path(__file__).name}", file=sys.stderr)
            return 1
        print(f"Manifiesto sincronizado: {OUTPUT.relative_to(ROOT)}")
        return 0

    OUTPUT.write_text(rendered, encoding="utf-8")
    print(f"Manifiesto generado: {OUTPUT.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
