import json
import re

import pytest

import export_slides_data
from contract import ROOT, load_solution

SLIDES = ROOT / "slides"
SOLUTION = load_solution()


def slides_data() -> dict:
    return json.loads((SLIDES / "data.js").read_text(encoding="utf-8").removeprefix("window.VENTAS = ").removesuffix(";\n"))


def test_slides_use_the_versioned_sales():
    assert (SLIDES / "data.js").read_text(encoding="utf-8") == export_slides_data.render(SOLUTION["dataset"])


def test_slides_data_adds_up_to_the_csv():
    total = 0.0
    for line in (ROOT / SOLUTION["dataset"]["path"]).read_text(encoding="utf-8").splitlines()[1:]:
        quantity, price = line.split(",")[-2:]
        total += int(quantity) * float(price)
    cells = [cell for month in slides_data()["ingresos"] for region in month for cell in region]
    assert sum(cells) == pytest.approx(total, abs=0.01)


def test_slides_ask_the_questions_of_the_contract():
    html = (SLIDES / "index.html").read_text(encoding="utf-8")
    asked = re.findall(r'<button[^>]*data-q="(Q\d)"[^>]*>(.*?)</button>', html)
    assert asked == [(question["id"], question["question"]) for question in SOLUTION["demo_questions"]]


def test_slides_load_nothing_from_other_domains():
    for path in [*SLIDES.glob("*.html"), *SLIDES.glob("*.css"), *SLIDES.glob("*.js")]:
        loaded = re.findall(r'(?:src=|<link [^>]*href=|url\(|import )["\']?(https?://[^"\')]+)', path.read_text(encoding="utf-8"))
        assert loaded == [], path.name
