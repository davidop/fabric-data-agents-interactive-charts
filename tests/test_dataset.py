import ast
import csv
import io
import re

import generate_sales
from contract import ITEM_ROOT, ROOT, load_solution

DATASET = load_solution()["dataset"]


def rows() -> list[dict]:
    return list(csv.DictReader(io.StringIO(generate_sales.render(DATASET))))


def test_same_seed_produces_the_same_file():
    assert generate_sales.render(DATASET) == generate_sales.render(DATASET)
    assert generate_sales.render(DATASET) != generate_sales.render({**DATASET, "seed": DATASET["seed"] + 1})


def test_versioned_csv_is_the_output_of_the_generator():
    assert (ROOT / DATASET["path"]).read_text(encoding="utf-8") == generate_sales.render(DATASET)


def test_every_month_region_and_product_has_sales():
    combinations = {(row["Fecha"][:7], row["Region"], row["Producto"]) for row in rows()}
    assert len(combinations) == 12 * len(DATASET["regions"]) * len(DATASET["unit_costs"])


def test_no_sale_is_below_cost():
    assert all(float(row["PrecioUnitario"]) > DATASET["unit_costs"][row["Producto"]] for row in rows())


def test_notebook_uses_the_products_costs_and_regions_of_the_contract():
    """El notebook no puede leer solution.yml en Fabric, así que repite estos valores."""
    source = (ITEM_ROOT / "nb_transformar_ventas.Notebook" / "notebook-content.py").read_text(encoding="utf-8")
    products = ast.literal_eval(re.search(r"^PRODUCTOS = (\[.*?^\])", source, re.MULTILINE | re.DOTALL).group(1))
    regions = ast.literal_eval(re.search(r"^REGIONES = (\[.*?\])", source, re.MULTILINE | re.DOTALL).group(1))
    assert {name: cost for _, name, cost in products} == DATASET["unit_costs"]
    assert [name for _, name in regions] == DATASET["regions"]
