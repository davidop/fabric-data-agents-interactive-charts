import json
from pathlib import Path

import validate_spec

LOGICAL_ID = "8cfbf1bb-b082-b20b-45a7-a9b8661b6c11"
FOREIGN_ID = "aaaaaaaa-1111-2222-3333-bbbbbbbbbbbb"
CURRENT_WORKSPACE = "00000000-0000-0000-0000-000000000000"

SOLUTION = {
    "environments": {"dev": {"workspace": "ws-dev"}, "test": {"workspace": "ws-test"}},
    "items": [{"name": "sm", "type": "SemanticModel", "requirements": ["RF-01"]}],
    "agent": {"item": "da", "source": "sm"},
}


def make_item(root: Path, name: str = "sm", item_type: str = "SemanticModel", content: str = "") -> Path:
    folder = root / f"{name}.{item_type}"
    folder.mkdir()
    platform = {"metadata": {"type": item_type, "displayName": name}, "config": {"logicalId": LOGICAL_ID}}
    (folder / ".platform").write_text(json.dumps(platform), encoding="utf-8")
    (folder / "content.json").write_text(content, encoding="utf-8")
    return folder


def make_agent(root: Path, **changes) -> None:
    folder = root / "da.DataAgent"
    source = folder / "Files/Config/draft/semantic-model-sm/datasource.json"
    source.parent.mkdir(parents=True)
    (folder / ".platform").write_text(json.dumps({"config": {"logicalId": CURRENT_WORKSPACE}}), encoding="utf-8")
    datasource = {"type": "semantic_model", "artifactId": LOGICAL_ID, "workspaceId": CURRENT_WORKSPACE, **changes}
    source.write_text(json.dumps(datasource), encoding="utf-8")


def test_repository_meets_the_spec():
    assert {name: errors for name, errors in validate_spec.run_checks().items() if errors} == {}


def test_requirement_without_task_is_rejected(tmp_path):
    (tmp_path / "a.tf").touch()
    errors = validate_spec.check_traceability("| RF-01 | x |\n| RF-02 | y |", "- [x] T01 (RF-01): x → `a.tf`", SOLUTION, tmp_path)
    assert errors == ["RF-02: requisito sin tarea que lo cubra"]


def test_undefined_requirement_is_rejected(tmp_path):
    errors = validate_spec.check_traceability("| RF-01 | x |", "- [ ] T01 (RF-01, RF-09): x → `a.tf`", SOLUTION, tmp_path)
    assert errors == ["RF-09: se usa en tasks.md o solution.yml, pero no está en spec.md"]


def test_finished_task_without_artifact_is_rejected(tmp_path):
    errors = validate_spec.check_traceability("| RF-01 | x |", "- [x] T01 (RF-01): x → `missing.tf`", SOLUTION, tmp_path)
    assert errors == ["T01: marcada como hecha, pero no existe missing.tf"]


def test_pending_task_does_not_need_its_artifact(tmp_path):
    assert validate_spec.check_traceability("| RF-01 | x |", "- [ ] T01 (RF-01): x → `missing.tf`", SOLUTION, tmp_path) == []


def test_undeclared_item_is_rejected(tmp_path):
    make_item(tmp_path)
    make_item(tmp_path, "hecho_con_clics")
    assert validate_spec.check_items(SOLUTION, tmp_path) == ["hecho_con_clics.SemanticModel: está en fabric-src/, pero no en solution.yml"]


def test_missing_item_is_rejected(tmp_path):
    assert validate_spec.check_items(SOLUTION, tmp_path) == ["sm.SemanticModel: declarado en solution.yml, pero no está en fabric-src/"]


def test_logical_id_is_allowed(tmp_path):
    make_item(tmp_path, content=f"{LOGICAL_ID} {CURRENT_WORKSPACE}")
    assert validate_spec.check_no_environment_ids(tmp_path) == []


def test_environment_id_is_rejected(tmp_path):
    make_item(tmp_path, content=FOREIGN_ID)
    assert validate_spec.check_no_environment_ids(tmp_path) == [f"sm.SemanticModel/content.json: ID de entorno {FOREIGN_ID}"]


def test_element_id_of_the_agent_is_allowed(tmp_path):
    elements = [{"display_name": "Ventas", "children": [{"display_name": "Ingresos", "id": FOREIGN_ID}]}]
    make_agent(tmp_path, elements=elements)
    make_item(tmp_path)
    assert validate_spec.check_no_environment_ids(tmp_path) == []


def test_agent_workspace_id_is_rejected_even_if_it_is_also_an_element_id(tmp_path):
    make_agent(tmp_path, workspaceId=FOREIGN_ID, elements=[{"display_name": "Ventas", "id": FOREIGN_ID}])
    make_item(tmp_path)
    assert len(validate_spec.check_no_environment_ids(tmp_path)) == 1


def test_parameter_rule_must_cover_every_environment(tmp_path):
    rules = tmp_path / "parameter.yml"
    rules.write_text("find_replace:\n  - find_value: x\n    replace_value: {dev: a}\n", encoding="utf-8")
    assert validate_spec.check_parameters(SOLUTION, rules) == ["parameter.yml: la regla 'x' no cubre test"]


def test_agent_with_its_semantic_model_is_accepted(tmp_path):
    make_item(tmp_path)
    make_agent(tmp_path)
    assert validate_spec.check_agent(SOLUTION, tmp_path) == []


def test_agent_pointing_to_another_item_is_rejected(tmp_path):
    make_item(tmp_path)
    make_agent(tmp_path, artifactId=FOREIGN_ID)
    assert validate_spec.check_agent(SOLUTION, tmp_path) == ["da: su fuente no es sm.SemanticModel"]


def test_agent_with_a_second_source_is_rejected(tmp_path):
    make_item(tmp_path)
    make_agent(tmp_path)
    extra = tmp_path / "da.DataAgent/Files/Config/draft/lakehouse-x/datasource.json"
    extra.parent.mkdir()
    extra.write_text("{}", encoding="utf-8")
    assert validate_spec.check_agent(SOLUTION, tmp_path) == ["da: debe tener una sola fuente y tiene 2"]


def test_question_about_a_missing_measure_is_rejected(tmp_path):
    tables = make_item(tmp_path) / "definition/tables"
    tables.mkdir(parents=True)
    (tables / "Ventas.tmdl").write_text("table Ventas\n\tmeasure 'Margen %' = 1\n\tcolumn Mes\n", encoding="utf-8")
    questions = [
        {"id": "Q1", "chart": "line", "measure": "Margen %", "dimensions": ["Mes"]},
        {"id": "Q2", "chart": "line", "measure": "Beneficio", "dimensions": ["Tienda"]},
        {"id": "Q3", "chart": None},
    ]
    assert validate_spec.check_demo_questions({**SOLUTION, "demo_questions": questions}, tmp_path) == [
        "Q2: la medida Beneficio no existe en sm",
        "Q2: la columna Tienda no existe en sm",
    ]


def test_dataset_with_a_missing_region_is_rejected(tmp_path):
    lines = [f"2025-{month:02}-01,Madrid,Monitor" for month in range(1, 13)]
    (tmp_path / "sales.csv").write_text("\n".join(["Fecha,Region,Producto", *lines]), encoding="utf-8")
    dataset = {"path": "sales.csv", "year": 2025, "regions": ["Madrid", "Cataluña"], "unit_costs": {"Monitor": 1.0}}
    assert validate_spec.check_dataset({"dataset": dataset}, tmp_path) == [
        "sales.csv: los regiones no coinciden con solution.yml: Cataluña"
    ]


def test_agent_elements_need_id_and_selection(tmp_path):
    """Sin `id` ni `is_selected`, la API acepta el agente, pero el portal no ve ninguna tabla marcada."""
    make_item(tmp_path)
    table = {"id": "Ventas", "is_selected": True, "display_name": "Ventas", "children": [{"display_name": "Ingresos"}]}
    make_agent(tmp_path, elements=[table])
    assert validate_spec.check_agent(SOLUTION, tmp_path) == ["da: Ingresos no tiene id o is_selected"]
