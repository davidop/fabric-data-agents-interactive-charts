import json
import re

import pytest

import generate_fixtures
from contract import load_solution

SOLUTION = load_solution()


def test_fixtures_come_from_the_versioned_sales():
    expected = generate_fixtures.render(SOLUTION)
    assert {path.stem: path.read_text(encoding="utf-8") for path in generate_fixtures.TARGET.glob("*.md")} == expected


@pytest.mark.parametrize("question", SOLUTION["demo_questions"], ids=lambda question: question["id"])
def test_each_answer_carries_the_rows_of_the_contract(question):
    answer = generate_fixtures.render(SOLUTION)[question["id"]]
    blocks = re.findall(r"```json\n(.*?)\n```", answer, re.DOTALL)
    if question["chart"] is None:
        assert blocks == []
    else:
        assert len(json.loads(blocks[0])["rows"]) == question["rows"]


@pytest.mark.parametrize("question", SOLUTION["demo_questions"], ids=lambda question: question["id"])
def test_each_answer_also_matches_the_english_question(question):
    """RNF-03: el agente pasa la pregunta en inglés al Data Agent."""
    answer = generate_fixtures.render(SOLUTION)[question["id"]]
    assert answer.startswith(f"# {question['question']}\n# {question['question_en']}\n\n")
