"""Contrasta Q5 con los importes de la presentación. Solo lee archivos locales."""

from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def compare(data: dict, rows: list[dict]) -> dict[tuple[str, str], float]:
    expected = {}
    for m, month in enumerate(data["meses"]):
        for r, region in enumerate(data["regiones"]):
            income = sum(data["ingresos"][m][r])
            cost = sum(data["coste"][m][r])
            if not income:
                raise ValueError(f"{month}, {region}: margen indefinido por ingresos nulos")
            expected[month, region] = round((income - cost) / income, 4)

    seen = set()
    for row in rows:
        key = row["Mes"], row["Región"]
        if key in seen:
            raise ValueError(f"Cruce duplicado: {key}")
        if key not in expected:
            raise ValueError(f"Cruce inesperado: {key}")
        seen.add(key)
        value = row["Margen %"]
        if type(value) not in (int, float) or round(value, 4) != expected[key]:
            raise ValueError(f"{key}: se esperaba {expected[key]} y se recibió {value}")
    missing = expected.keys() - seen
    if missing:
        raise ValueError(f"Faltan cruces: {sorted(missing)}")
    return expected


def main() -> int:
    source = (ROOT / "slides/data.js").read_text(encoding="utf-8").strip()
    data = json.loads(source.removeprefix("window.VENTAS = ").removesuffix(";"))
    answer = (ROOT / "src/mcp-server/fixtures/Q5.md").read_text(encoding="utf-8")
    blocks = re.findall(r"```json\n(.*?)\n```", answer, re.DOTALL)
    if len(blocks) != 1:
        raise ValueError("Q5 debe contener un único bloque JSON")
    margins = compare(data, json.loads(blocks[0])["rows"])
    regions = data["regiones"]
    if len(margins) != 48 or len(regions) != 4:
        raise ValueError("El caso de Contoso requiere 12 meses y 4 regiones")
    low = min(regions, key=lambda r: margins["2025-11", r])
    drops = {r: margins["2025-10", r] - margins["2025-11", r] for r in regions}
    largest = max(regions, key=drops.get)
    print(f"{len(margins)} cruces coinciden a cuatro decimales. Datos locales, sin consultar Fabric.")
    print(f"Margen más bajo en noviembre: {low}, {100 * margins['2025-11', low]:.1f} %".replace(".", ","))
    print(f"Mayor caída desde octubre: {largest}, {100 * drops[largest]:.1f} puntos porcentuales".replace(".", ","))
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except (OSError, ValueError, KeyError, TypeError, IndexError) as error:
        sys.exit(f"No se pudo verificar Q5: {error}")
