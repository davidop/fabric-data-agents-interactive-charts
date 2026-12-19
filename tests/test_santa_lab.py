"""Consistencia local de Santa's Data Lab con fixtures y datos sintéticos."""

from __future__ import annotations

import importlib.util
import json
import re
import sys
import unittest
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts" / "data"))
import generate_santa_lab_manifest as generator


def load_ventas() -> dict:
    source = (ROOT / "slides" / "data.js").read_text(encoding="utf-8").strip()
    return json.loads(source.removeprefix("window.VENTAS = ").removesuffix(";"))


class SantaLabTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.manifest = json.loads((ROOT / "slides" / "santas-data-lab.json").read_text(encoding="utf-8"))
        cls.ventas = load_ventas()

    def test_manifest_matches_fixtures(self):
        for mission_id, mission in self.manifest["missions"].items():
            fixture = generator.parse_fixture(generator.FIXTURES / f"{mission_id}.md")
            self.assertEqual(mission["fixture_question"], fixture["fixture_question"])
            self.assertEqual(mission["answer"], fixture["answer"])
            self.assertEqual(mission["chart"], fixture["chart"])

    def test_versioned_manifest_is_synchronized(self):
        rendered = generator.render_manifest()
        current = (ROOT / "slides" / "santas-data-lab.json").read_text(encoding="utf-8")
        self.assertEqual(current, rendered)

    def test_q1_fixture_totals_match_synthetic_data(self):
        chart = self.manifest["missions"]["Q1"]["chart"]
        for row in chart["rows"]:
            month = int(row["Mes"][5:]) - 1
            expected = sum(
                product
                for region in self.ventas["ingresos"][month]
                for product in region
            )
            self.assertAlmostEqual(row["Ingresos"], expected, places=2)

    def test_q2_fixture_totals_match_synthetic_data(self):
        chart = self.manifest["missions"]["Q2"]["chart"]
        regions = self.ventas["regiones"]
        for row in chart["rows"]:
            r = regions.index(row["Región"])
            expected = sum(
                product
                for month in self.ventas["ingresos"]
                for product in month[r]
            )
            self.assertAlmostEqual(row["Ingresos"], expected, places=2)

    def test_q3_fixture_rows_match_synthetic_data(self):
        chart = self.manifest["missions"]["Q3"]["chart"]
        regions = self.ventas["regiones"]
        products = self.ventas["productos"]
        for row in chart["rows"]:
            r = regions.index(row["Región"])
            p = products.index(row["Producto"])
            expected = sum(month[r][p] for month in self.ventas["ingresos"])
            self.assertAlmostEqual(row["Ingresos"], expected, places=2)

    def test_q4_fixture_totals_match_synthetic_data(self):
        chart = self.manifest["missions"]["Q4"]["chart"]
        products = self.ventas["productos"]
        for row in chart["rows"]:
            p = products.index(row["Producto"])
            expected = sum(month[r][p] for month in self.ventas["ingresos"] for r in range(len(self.ventas["regiones"])))
            self.assertAlmostEqual(row["Ingresos"], expected, places=2)

    def test_q5_fixture_margins_match_synthetic_data(self):
        chart = self.manifest["missions"]["Q5"]["chart"]
        regions = self.ventas["regiones"]
        for row in chart["rows"]:
            month = int(row["Mes"][5:]) - 1
            r = regions.index(row["Región"])
            income = sum(self.ventas["ingresos"][month][r])
            cost = sum(self.ventas["coste"][month][r])
            self.assertAlmostEqual(row["Margen %"], round((income - cost) / income, 4), places=4)

    def test_q6_has_no_chart(self):
        self.assertIsNone(self.manifest["missions"]["Q6"]["chart"])

    def test_lab_does_not_reference_cloud_endpoints(self):
        for name in ("santas-data-lab.html", "santas-data-lab.js", "santas-data-lab.css"):
            source = (ROOT / "slides" / name).read_text(encoding="utf-8")
            lower = source.lower()
            self.assertNotIn("api.fabric.microsoft.com", lower)
            self.assertNotIn("m365.cloud.microsoft", lower)


if __name__ == "__main__":
    unittest.main()
