import assert from "node:assert/strict";
import { test } from "node:test";

import type { ChartSpec } from "../../mcp-server/schema/chart-spec.ts";
import { compatibleTypes, seriesOf, toTable, toVisual } from "../src/chart.ts";

const chart = (changes: Partial<ChartSpec>): ChartSpec => ({
  version: "1.0", type: "column", title: "Prueba", x: "Región", y: "Ingresos", series: null,
  rows: [{ Región: "Madrid", Ingresos: 1200.4 }, { Región: "Cataluña", Ingresos: 800 }],
  truncated: false, source: { agent: "da_ventas", simulated: true }, ...changes,
});
const monthly = chart({
  type: "line", x: "Mes", y: "Margen %", series: "Región",
  rows: [
    { Mes: "2025-01", Región: "Madrid", "Margen %": 0.325 }, { Mes: "2025-01", Región: "Cataluña", "Margen %": 0.3 },
    { Mes: "2025-02", Región: "Madrid", "Margen %": 0.35 },
  ],
});

test("solo ofrece tipos de gráfico que tienen sentido con los datos", () => {
  assert.deepEqual(compatibleTypes(chart({})), ["column", "pie"]);
  assert.deepEqual(compatibleTypes(chart({ type: "pie" })), ["pie", "column"]);
  assert.deepEqual(compatibleTypes(chart({ type: "stackedColumn", series: "Producto" })), ["stackedColumn", "column"]);
  assert.deepEqual(compatibleTypes(chart({ type: "line", x: "Mes", rows: [{ Mes: "2025-01", Ingresos: 1 }] })), ["line", "column"]);
});

test("los porcentajes y los negativos no se reparten en partes", () => {
  assert.deepEqual(compatibleTypes(chart({ y: "Margen %", rows: [{ Región: "Madrid", "Margen %": 0.3 }] })), ["column"]);
  assert.deepEqual(compatibleTypes(monthly), ["line"]);
  assert.deepEqual(compatibleTypes(chart({ y: "Margen", rows: [{ Región: "Madrid", Margen: -3 }] })), ["column"]);
});

test("el gráfico recibe las mismas cifras que el contrato", () => {
  const { data } = toVisual(chart({}), "column", new Set(), "light");
  assert.deepEqual(data.rows, [["Madrid", 1200.4], ["Cataluña", 800]]);
});

test("los importes parten de cero y los porcentajes, no", () => {
  const ingresos = chart({ type: "line", x: "Mes", rows: [{ Mes: "2025-01", Ingresos: 40 }, { Mes: "2025-02", Ingresos: 50 }] });
  assert.equal(toVisual(ingresos, "line", new Set(), "light").spec.encoding.y?.scale.zero, true);
  assert.equal(toVisual(monthly, "line", new Set(), "light").spec.encoding.y?.scale.zero, false);
});

test("si todos los meses son del mismo año, el año va solo en el título del eje", () => {
  const { data, spec } = toVisual(monthly, "line", new Set(), "light");
  assert.deepEqual(data.rows.map(([month]) => month), ["ene", "ene", "feb"]);
  assert.equal(spec.encoding.x?.title, "2025");
  const two = chart({ type: "line", x: "Mes", rows: [{ Mes: "2025-12", Ingresos: 1 }, { Mes: "2026-01", Ingresos: 2 }] });
  assert.deepEqual(toVisual(two, "line", new Set(), "light").data.rows.map(([month]) => month), ["dic 2025", "ene 2026"]);
});

test("ocultar una serie no cambia el color de las demás", () => {
  assert.deepEqual(seriesOf(monthly), ["Madrid", "Cataluña"]);
  const all = toVisual(monthly, "line", new Set(), "light");
  const some = toVisual(monthly, "line", new Set(["Madrid"]), "light");
  assert.equal(some.data.rows.length, 1);
  assert.deepEqual(some.spec.encoding.color, all.spec.encoding.color);
});

test("la tabla cruza el eje con las series y deja vacío lo que falta", () => {
  const { head, rows } = toTable(monthly);
  assert.deepEqual(head, ["Mes", "Madrid", "Cataluña"]);
  assert.deepEqual(rows, [["ene 2025", "32,5 %", "30,0 %"], ["feb 2025", "35,0 %", "–"]]);
  assert.deepEqual(toTable(chart({})), { head: ["Región", "Ingresos"], rows: [["Madrid", "1.200 €"], ["Cataluña", "800 €"]] });
});
