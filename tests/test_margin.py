"""Pruebas de la comprobación local de la pregunta 5."""

import unittest

from check_margin import compare


class MarginTest(unittest.TestCase):
    def setUp(self):
        self.data = {
            "meses": ["2025-11"],
            "regiones": ["A", "B"],
            "ingresos": [[[10, 90], [100]]],
            "coste": [[[5, 81], [80]]],
        }
        self.rows = [
            {"Mes": "2025-11", "Región": "B", "Margen %": 0.2},
            {"Mes": "2025-11", "Región": "A", "Margen %": 0.14},
        ]

    def test_uses_totals_and_matches_keys_in_any_order(self):
        self.assertEqual(compare(self.data, self.rows)["2025-11", "A"], 0.14)

    def test_detects_bad_data(self):
        cases = [
            (self.rows[:1], "Faltan cruces"),
            (self.rows + [self.rows[0]], "duplicado"),
            ([dict(self.rows[0], Mes="2025-10")], "inesperado"),
            ([{**self.rows[0], "Margen %": 0.201}], "se esperaba"),
        ]
        for rows, message in cases:
            with self.subTest(message=message), self.assertRaisesRegex(ValueError, message):
                compare(self.data, rows)

    def test_rejects_zero_income(self):
        self.data["ingresos"][0][1] = [0]
        with self.assertRaisesRegex(ValueError, "ingresos nulos"):
            compare(self.data, self.rows)


class CsvMarginTest(unittest.TestCase):
    def test_margins_come_from_the_csv(self):
        """Sin respuestas preparadas: el margen de cada mes y región se calcula del CSV."""
        from check_margin import margins_from_csv
        from contract import load_solution

        rows = margins_from_csv(load_solution()["dataset"])
        self.assertEqual(len(rows), 48)
        november = {row["Región"]: row["Margen %"] for row in rows if row["Mes"] == "2025-11"}
        self.assertEqual(min(november, key=november.get), "Andalucía")
        self.assertAlmostEqual(november["Andalucía"], 0.177, places=3)
