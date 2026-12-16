"""Resume las ventas por mes, región y producto para el gráfico interactivo de la presentación.

Uso: python scripts/data/export_slides_data.py
"""

from __future__ import annotations

import csv
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "sdd"))

from contract import ROOT, load_solution  # noqa: E402

TARGET = ROOT / "slides" / "data.js"


def render(dataset: dict) -> str:
    months = [f"{dataset['year']}-{month:02}" for month in range(1, 13)]
    regions, products = dataset["regions"], list(dataset["unit_costs"])
    revenue = [[[0.0] * len(products) for _ in regions] for _ in months]
    cost = [[[0.0] * len(products) for _ in regions] for _ in months]

    with (ROOT / dataset["path"]).open(encoding="utf-8", newline="") as file:
        for sale in csv.DictReader(file):
            m, r, p = months.index(sale["Fecha"][:7]), regions.index(sale["Region"]), products.index(sale["Producto"])
            quantity = int(sale["Cantidad"])
            revenue[m][r][p] = round(revenue[m][r][p] + quantity * float(sale["PrecioUnitario"]), 2)
            cost[m][r][p] = round(cost[m][r][p] + quantity * dataset["unit_costs"][sale["Producto"]], 2)

    data = {"meses": months, "regiones": regions, "productos": products, "ingresos": revenue, "coste": cost}
    return f"window.VENTAS = {json.dumps(data, ensure_ascii=False, separators=(',', ':'))};\n"


def main() -> int:
    TARGET.write_text(render(load_solution()["dataset"]), encoding="utf-8", newline="\n")
    print(TARGET.relative_to(ROOT).as_posix())
    return 0


if __name__ == "__main__":
    sys.exit(main())
