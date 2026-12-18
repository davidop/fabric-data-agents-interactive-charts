"""Puerta de validación: ¿el repositorio cumple lo que dice la especificación?

Uso: python scripts/sdd/validate_spec.py
"""

from __future__ import annotations

import csv
import json
import re
import sys
from pathlib import Path

import yaml

from contract import ITEM_ROOT, ROOT, SPEC_DIR, load_solution

REQUIREMENT = r"(?:RF|RNF)-\d{2}"
GUID = re.compile(r"\b[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\b", re.IGNORECASE)
# Fabric usa este valor para decir "el workspace actual".
CURRENT_WORKSPACE = "00000000-0000-0000-0000-000000000000"


def check_traceability(spec: str, tasks: str, solution: dict, root: Path = ROOT) -> list[str]:
    """Todo requisito tiene tarea, y toda tarea hecha apunta a un artefacto que existe."""
    errors = []
    defined = set(re.findall(rf"^\| ({REQUIREMENT}) \|", spec, re.MULTILINE))
    covered: set[str] = set()

    for line in tasks.splitlines():
        match = re.match(r"- \[([ x])\] (T\d{2}) \((.*?)\): .* → `(.+?)`", line)
        if not match:
            continue
        done, task, refs, artifact = match.groups()
        covered.update(re.findall(REQUIREMENT, refs))
        if done == "x" and not (root / artifact).exists():
            errors.append(f"{task}: marcada como hecha, pero no existe {artifact}")

    in_contract = {req for item in solution["items"] for req in item["requirements"]}
    errors += [f"{req}: requisito sin tarea que lo cubra" for req in sorted(defined - covered)]
    errors += [f"{req}: se usa en tasks.md o solution.yml, pero no está en spec.md"
               for req in sorted((covered | in_contract) - defined)]
    return errors


def check_items(solution: dict, item_root: Path = ITEM_ROOT) -> list[str]:
    """Los ítems de fabric-src son exactamente los declarados en el contrato."""
    errors = []
    declared = {f"{item['name']}.{item['type']}" for item in solution["items"]}
    present = {folder.name for folder in item_root.iterdir() if folder.is_dir()}

    errors += [f"{name}: declarado en solution.yml, pero no está en fabric-src/" for name in sorted(declared - present)]
    errors += [f"{name}: está en fabric-src/, pero no en solution.yml" for name in sorted(present - declared)]

    for name in sorted(declared & present):
        platform = item_root / name / ".platform"
        if not platform.exists():
            errors.append(f"{name}: falta .platform")
            continue
        metadata = json.loads(platform.read_text(encoding="utf-8"))["metadata"]
        if f"{metadata['displayName']}.{metadata['type']}" != name:
            errors.append(f"{name}: .platform describe {metadata['displayName']}.{metadata['type']}")
    return errors


def logical_id(item: Path) -> str:
    return json.loads((item / ".platform").read_text(encoding="utf-8"))["config"]["logicalId"].lower()


def without_element_ids(node):
    """Quita los `id` de los elementos del Data Agent: son internos y no identifican ningún entorno."""
    if isinstance(node, list):
        return [without_element_ids(child) for child in node]
    if isinstance(node, dict):
        return {key: without_element_ids(value) for key, value in node.items() if key != "id"}
    return node


def check_no_environment_ids(item_root: Path = ITEM_ROOT) -> list[str]:
    """RNF-02: los únicos GUIDs permitidos son los logicalId y los elements[].id del Data Agent."""
    allowed = {CURRENT_WORKSPACE} | {logical_id(platform.parent) for platform in item_root.glob("*/.platform")}

    errors = []
    for path in sorted(p for p in item_root.rglob("*") if p.is_file()):
        content = path.read_text(encoding="utf-8")
        if path.name == "datasource.json":
            source = json.loads(content)
            content = json.dumps({**source, "elements": without_element_ids(source.get("elements", []))})
        for guid in sorted(set(GUID.findall(content))):
            if guid.lower() not in allowed:
                errors.append(f"{path.relative_to(item_root).as_posix()}: ID de entorno {guid}")
    return errors


def check_parameters(solution: dict, parameter_file: Path = ITEM_ROOT / "parameter.yml") -> list[str]:
    """Cada regla de parameter.yml cubre todos los entornos de la especificación."""
    rules = yaml.safe_load(parameter_file.read_text(encoding="utf-8"))["find_replace"]
    expected = set(solution["environments"])
    return [
        f"parameter.yml: la regla {rule['find_value']!r} no cubre {', '.join(sorted(expected - set(rule['replace_value'])))}"
        for rule in rules
        if expected - set(rule["replace_value"])
    ]


def check_agent(solution: dict, item_root: Path = ITEM_ROOT) -> list[str]:
    """RF-04: la única fuente del Data Agent es el modelo semántico."""
    agent = solution["agent"]
    sources = list((item_root / f"{agent['item']}.DataAgent" / "Files/Config/draft").glob("*/datasource.json"))
    if len(sources) != 1:
        return [f"{agent['item']}: debe tener una sola fuente y tiene {len(sources)}"]
    source = json.loads(sources[0].read_text(encoding="utf-8"))
    model = item_root / f"{agent['source']}.SemanticModel"
    if source["type"] != "semantic_model" or source["artifactId"].lower() != logical_id(model):
        return [f"{agent['item']}: su fuente no es {model.name}"]
    # La API acepta elementos sin `id` ni `is_selected`, pero el portal no ve entonces ninguna tabla marcada.
    return [
        f"{agent['item']}: {element['display_name']} no tiene id o is_selected"
        for element in walk_elements(source.get("elements", []))
        if "id" not in element or "is_selected" not in element
    ]


def walk_elements(elements: list[dict]):
    for element in elements:
        yield element
        yield from walk_elements(element.get("children", []))


def check_demo_questions(solution: dict, item_root: Path = ITEM_ROOT) -> list[str]:
    """Las preguntas de la demo usan medidas y columnas que existen en el modelo semántico."""
    model = solution["agent"]["source"]
    text = "\n".join(path.read_text(encoding="utf-8") for path in (item_root / f"{model}.SemanticModel/definition/tables").glob("*.tmdl"))
    measures = {name.strip("'") for name in re.findall(r"^\tmeasure ('.+?'|\S+) =", text, re.MULTILINE)}
    columns = {name.strip("'") for name in re.findall(r"^\tcolumn ('.+?'|\S+)", text, re.MULTILINE)}

    errors = []
    for question in solution["demo_questions"]:
        if question["chart"] is None:
            continue
        if question["measure"] not in measures:
            errors.append(f"{question['id']}: la medida {question['measure']} no existe en {model}")
        errors += [f"{question['id']}: la columna {name} no existe en {model}" for name in question["dimensions"] if name not in columns]
    return errors


def check_dataset(solution: dict, root: Path = ROOT) -> list[str]:
    """RF-01: el CSV cubre los meses, regiones y productos del contrato."""
    dataset = solution["dataset"]
    with (root / dataset["path"]).open(encoding="utf-8", newline="") as file:
        sales = list(csv.DictReader(file))
    expected = {
        "meses": ({sale["Fecha"][:7] for sale in sales}, {f"{dataset['year']}-{month:02}" for month in range(1, 13)}),
        "regiones": ({sale["Region"] for sale in sales}, set(dataset["regions"])),
        "productos": ({sale["Producto"] for sale in sales}, set(dataset["unit_costs"])),
    }
    return [f"{dataset['path']}: los {name} no coinciden con solution.yml: {', '.join(sorted(found ^ wanted))}"
            for name, (found, wanted) in expected.items() if found != wanted]


def run_checks() -> dict[str, list[str]]:
    solution = load_solution()
    spec = (SPEC_DIR / "spec.md").read_text(encoding="utf-8")
    tasks = (SPEC_DIR / "tasks.md").read_text(encoding="utf-8")
    return {
        "Trazabilidad requisito → tarea → artefacto": check_traceability(spec, tasks, solution),
        "Ítems declarados = ítems en el repositorio": check_items(solution),
        "Sin IDs de entorno en las definiciones": check_no_environment_ids(),
        "Parámetros para todos los entornos": check_parameters(solution),
        "El Data Agent solo usa el modelo semántico": check_agent(solution),
        "Las preguntas de la demo existen en el modelo": check_demo_questions(solution),
        "El CSV cumple el contrato de datos": check_dataset(solution),
    }


def main() -> int:
    sys.stdout.reconfigure(encoding="utf-8")
    results = run_checks()
    for name, errors in results.items():
        print(f"[{'ERROR' if errors else 'OK'}] {name}")
        for error in errors:
            print(f"        {error}")
    failed = any(results.values())
    print("\nEl repositorio NO cumple la especificación." if failed else "\nEl repositorio cumple la especificación.")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
