import html
import json
import re
import zipfile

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


def powerpoint_notes() -> list[str]:
    """Notas del orador del PowerPoint, en el orden de la presentación y en texto plano."""
    deck = zipfile.ZipFile(ROOT / "assets/presentation/De_los_datos_a_la_accion_Fabric_Christmas_Presents_2026.pptx")
    read = lambda name: deck.read(name).decode("utf-8")
    targets = dict(re.findall(r'Id="([^"]+)"[^>]*Target="(slides/slide\d+\.xml)"', read("ppt/_rels/presentation.xml.rels")))
    notes = []
    for rid in re.findall(r'<p:sldId [^>]*r:id="([^"]+)"', read("ppt/presentation.xml")):
        slide = targets[rid].split("/")[-1]
        note = re.search(r"notesSlide\d+\.xml", read(f"ppt/slides/_rels/{slide}.rels")).group(0)
        body = re.search(r'<p:sp>(?:(?!</p:sp>).)*type="body".*?</p:sp>', read(f"ppt/notesSlides/{note}"), re.S).group(0)
        paragraphs = ["".join(re.findall(r"<a:t>([^<]*)</a:t>", p)) for p in re.findall(r"<a:p>.*?</a:p>", body, re.S)]
        notes.append(" ".join(html.unescape(p).strip() for p in paragraphs if p.strip()))
    return notes


def test_slides_carry_the_same_notes_as_the_powerpoint():
    page = (SLIDES / "index.html").read_text(encoding="utf-8")
    asides = re.findall(r'<aside class="notes">(.*?)</aside>', page, re.S)
    web = [" ".join(html.unescape(re.sub(r"<[^>]+>", "", p)).strip() for p in re.findall(r"<p>(.*?)</p>", aside, re.S)) for aside in asides]
    assert web == powerpoint_notes()
