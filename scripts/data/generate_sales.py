"""Genera las ventas sintéticas de Contoso Retail. La misma semilla produce el mismo archivo.

Uso: python scripts/data/generate_sales.py
"""

from __future__ import annotations

import calendar
import csv
import io
import random
import sys
from datetime import date
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "sdd"))

from contract import ROOT, load_solution  # noqa: E402

COLUMNS = ["IdVenta", "Fecha", "Region", "Producto", "Cantidad", "PrecioUnitario"]

# Ninguno de estos números es real. Están elegidos para que los gráficos cuenten algo:
# campaña de Navidad, descuentos en noviembre y regiones con comportamientos distintos.
PRICES = {"Portátil": 899.0, "Monitor": 229.0, "Teclado": 59.0, "Ratón": 29.0, "Auriculares": 99.0}
MAX_QUANTITY = {"Portátil": 2, "Monitor": 3, "Teclado": 6, "Ratón": 8, "Auriculares": 4}
SEASON = [0.95, 0.85, 0.95, 0.95, 1.0, 1.05, 0.9, 0.7, 1.15, 1.05, 1.4, 1.6]
CAMPAIGN_DISCOUNT = {1: 0.08, 7: 0.05, 11: 0.15}
REGION_SIZE = {"Madrid": 1.3, "Cataluña": 1.15, "Andalucía": 0.95, "País Vasco": 0.6}
REGION_GROWTH = {"Madrid": 0.1, "Cataluña": 0.0, "Andalucía": -0.15, "País Vasco": 0.6}
REGION_DISCOUNT = {"Madrid": 0.02, "Cataluña": 0.04, "Andalucía": 0.07, "País Vasco": 0.0}
ORDERS_PER_MONTH = 6


def generate(dataset: dict) -> list[list]:
    rng = random.Random(dataset["seed"])
    sales = []
    for month in range(1, 13):
        days = calendar.monthrange(dataset["year"], month)[1]
        for region in dataset["regions"]:
            growth = 1 + REGION_GROWTH[region] * (month - 1) / 11
            orders = max(1, round(ORDERS_PER_MONTH * SEASON[month - 1] * REGION_SIZE[region] * growth))
            for product in dataset["unit_costs"]:
                for _ in range(orders):
                    discount = CAMPAIGN_DISCOUNT.get(month, 0) + REGION_DISCOUNT[region] + rng.uniform(0, 0.04)
                    sales.append([
                        date(dataset["year"], month, rng.randint(1, days)).isoformat(),
                        region,
                        product,
                        rng.randint(1, MAX_QUANTITY[product]),
                        f"{PRICES[product] * (1 - discount):.2f}",
                    ])
    sales.sort(key=lambda sale: sale[0])
    return [[number, *sale] for number, sale in enumerate(sales, start=1)]


def render(dataset: dict) -> str:
    output = io.StringIO()
    writer = csv.writer(output, lineterminator="\n")
    writer.writerow(COLUMNS)
    writer.writerows(generate(dataset))
    return output.getvalue()


def main() -> int:
    dataset = load_solution()["dataset"]
    target = ROOT / dataset["path"]
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(render(dataset), encoding="utf-8", newline="\n")
    print(f"{dataset['path']}: {len(generate(dataset))} ventas")
    return 0


if __name__ == "__main__":
    sys.exit(main())
