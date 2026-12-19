"""Prepara las respuestas con las que el servidor MCP funciona sin tenant.

Imitan el formato que piden las instrucciones del Data Agent, con cifras calculadas desde el CSV.
No las ha escrito ningún agente: cuando se haga V04, se podrán sustituir por respuestas reales.

Uso: python scripts/data/generate_fixtures.py
"""

from __future__ import annotations

import csv
import json
import sys
from collections import defaultdict
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "sdd"))

from contract import ROOT, load_solution  # noqa: E402

TARGET = ROOT / "src" / "mcp-server" / "fixtures"


def load_sales(dataset: dict) -> list[dict]:
    with (ROOT / dataset["path"]).open(encoding="utf-8", newline="") as file:
        return [
            {
                "Mes": sale["Fecha"][:7],
                "Región": sale["Region"],
                "Producto": sale["Producto"],
                "ingresos": int(sale["Cantidad"]) * float(sale["PrecioUnitario"]),
                "coste": int(sale["Cantidad"]) * dataset["unit_costs"][sale["Producto"]],
            }
            for sale in csv.DictReader(file)
        ]


def aggregate(sales: list[dict], dimensions: list[str], measure: str) -> list[dict]:
    """Una fila por combinación de dimensiones, en el orden en que las devolvería una consulta."""
    groups: dict[tuple, list[float]] = defaultdict(lambda: [0.0, 0.0])
    for sale in sales:
        group = groups[tuple(sale[name] for name in dimensions)]
        group[0] += sale["ingresos"]
        group[1] += sale["coste"]
    value = {
        "Ingresos": lambda income, cost: round(income, 2),
        "Margen %": lambda income, cost: round((income - cost) / income, 4),
    }[measure]
    return [{**dict(zip(dimensions, key)), measure: value(*groups[key])} for key in sorted(groups)]


def euros(value: float) -> str:
    return f"{value:,.0f} €".replace(",", ".")


def percent(value: float) -> str:
    return f"{value * 100:.1f} %".replace(".", ",")


def month(key: str) -> str:
    names = "enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre".split()
    return names[int(key[5:]) - 1]


def summary(question_id: str, rows: list[dict]) -> tuple[str, str]:
    """Título del gráfico y conclusión, con las cifras calculadas."""
    if question_id == "Q1":
        first, last = rows[0]["Ingresos"], rows[-1]["Ingresos"]
        return "Ingresos por mes", f"Los ingresos pasan de {euros(first)} en enero a {euros(last)} en diciembre."
    if question_id == "Q2":
        top, total = max(rows, key=lambda row: row["Ingresos"]), sum(row["Ingresos"] for row in rows)
        return "Ingresos por región", (f"{top['Región']} es la región con más ingresos: {euros(top['Ingresos'])}, "
                                       f"un {percent(top['Ingresos'] / total)} del total.")
    if question_id == "Q3":
        top = max(rows, key=lambda row: row["Ingresos"])
        return "Ingresos por región y producto", (f"La combinación con más ingresos es {top['Producto']} en {top['Región']}, "
                                                  f"con {euros(top['Ingresos'])}.")
    if question_id == "Q4":
        top, total = max(rows, key=lambda row: row["Ingresos"]), sum(row["Ingresos"] for row in rows)
        return "Ingresos por producto", f"{top['Producto']} supone el {percent(top['Ingresos'] / total)} de los ingresos."
    if question_id == "Q5":
        low = min(rows, key=lambda row: row["Margen %"])
        return "Margen % por mes y región", (f"El porcentaje de margen más bajo es el de {low['Región']} en {month(low['Mes'])}: "
                                             f"{percent(low['Margen %'])}.")
    raise ValueError(f"{question_id}: pregunta sin respuesta preparada")


def render(solution: dict) -> dict[str, str]:
    sales = load_sales(solution["dataset"])
    answers = {}
    for item in solution["demo_questions"]:
        heading = f"# {item['question']}\n# {item['question_en']}"
        if item["chart"] is None:
            answers[item["id"]] = (f"{heading}\n\nNo puedo responder: solo tengo ventas de "
                                   f"{solution['dataset']['year']} y no hay previsiones en el modelo.\n")
            continue
        rows = aggregate(sales, item["dimensions"], item["measure"])
        title, conclusion = summary(item["id"], rows)
        header = {
            "version": solution["chart_spec"]["version"],
            "type": item["chart"],
            "title": title,
            "x": item["dimensions"][0],
            "y": item["measure"],
            "series": item["dimensions"][1] if len(item["dimensions"]) > 1 else None,
        }
        fields = [f"  {json.dumps(key)}: {json.dumps(value, ensure_ascii=False)}," for key, value in header.items()]
        lines = ",\n".join(f"    {json.dumps(row, ensure_ascii=False)}" for row in rows)
        block = "\n".join(["{", *fields, '  "rows": [', lines, "  ],", '  "truncated": false', "}"])
        answers[item["id"]] = f"{heading}\n\n{conclusion}\n\n```json\n{block}\n```\n"
    return answers


def main() -> int:
    TARGET.mkdir(parents=True, exist_ok=True)
    for name, content in render(load_solution()).items():
        (TARGET / f"{name}.md").write_text(content, encoding="utf-8", newline="\n")
    print(TARGET.relative_to(ROOT).as_posix())
    return 0


if __name__ == "__main__":
    sys.exit(main())
