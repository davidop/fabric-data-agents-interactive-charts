import assert from "node:assert/strict";
import { test } from "node:test";

import { readAnswer } from "../src/chart-spec.ts";
import schema from "../schema/chart-spec.schema.json" with { type: "json" };
import { solution } from "./contract.ts";

const VALID = {
  version: "1.0",
  type: "column",
  title: "Ingresos por región",
  x: "Región",
  y: "Ingresos",
  series: null,
  rows: [{ Región: "Madrid", Ingresos: 20 }, { Región: "Cataluña", Ingresos: 10.5 }],
  truncated: false,
};
const answer = (block: unknown) => `Madrid va primera.\n\n\`\`\`json\n${JSON.stringify(block)}\n\`\`\``;
const read = (block: object) => readAnswer(answer({ ...VALID, ...block }), { simulated: true });

function rejected(result: ReturnType<typeof readAnswer>, reason: RegExp) {
  assert.equal(result.chart, null);
  assert.match(result.reason ?? "", reason);
  assert.equal(result.text, "Madrid va primera.");
}

test("el esquema y el contrato dicen lo mismo", () => {
  assert.equal(schema.properties.version.const, solution.chart_spec.version);
  assert.deepEqual(schema.properties.type.enum, solution.chart_spec.types);
  assert.equal(schema.properties.rows.maxItems, solution.chart_spec.max_rows);
});

test("una respuesta válida da texto y gráfico, sin cambiar las cifras", () => {
  const result = read({});
  assert.equal(result.text, "Madrid va primera.");
  assert.equal(result.reason, null);
  assert.deepEqual(result.chart, { ...VALID, source: { agent: "da_ventas", simulated: true } });
});

test("el origen lo pone el servidor, aunque el agente diga otra cosa", () => {
  const result = read({ source: { agent: "otro", simulated: false } });
  assert.deepEqual(result.chart?.source, { agent: "da_ventas", simulated: true });
});

test("las líneas salen ordenadas por fecha", () => {
  const rows = [{ Mes: "2025-02", Ingresos: 2 }, { Mes: "2025-01", Ingresos: 1 }];
  assert.deepEqual(read({ type: "line", x: "Mes", rows }).chart?.rows, rows.toReversed());
});

test("sin bloque de datos no hay gráfico", () => {
  const result = readAnswer("No tengo previsiones.", { simulated: true });
  assert.deepEqual(result, { text: "No tengo previsiones.", chart: null, reason: "La respuesta no incluye datos para dibujar." });
});

test("un bloque mal formado no da gráfico", () => {
  rejected(readAnswer("Madrid va primera.\n```json\n{\"version\": \n```", { simulated: true }), /no es un JSON válido/);
  rejected(readAnswer("Madrid va primera.\n```json\n{\"version\":", { simulated: true }), /incompleto/);
  rejected(readAnswer(`${answer(VALID)}\n${answer(VALID).split("\n\n")[1]}`, { simulated: true }), /más de un bloque/);
  rejected(readAnswer("Madrid va primera.\n```json\n[]\n```", { simulated: true }), /contrato/);
});

const OUT_OF_CONTRACT: Record<string, [object, RegExp]> = {
  "tipo de gráfico no admitido": [{ type: "radar" }, /contrato/],
  "versión desconocida": [{ version: "2.0" }, /contrato/],
  "sin filas": [{ rows: [] }, /contrato/],
  "más filas de las permitidas": [{ rows: Array.from({ length: 201 }, (_, i) => ({ Región: `R${i}`, Ingresos: 1 })) }, /contrato/],
  "medida que no existe": [{ y: "Beneficio", rows: [{ Región: "Madrid", Beneficio: 1 }] }, /contrato/],
  "campo inventado": [{ color: "rojo" }, /contrato/],
  "valor con formato": [{ rows: [{ Región: "Madrid", Ingresos: "20 €" }] }, /Ingresos.*número/],
  "valor vacío": [{ rows: [{ Región: "Madrid", Ingresos: null }] }, /contrato/],
  "falta una columna": [{ rows: [{ Región: "Madrid" }] }, /columnas/],
  "sobra una columna": [{ rows: [{ Región: "Madrid", Ingresos: 1, Coste: 1 }] }, /columnas/],
  "categoría que no es texto": [{ rows: [{ Región: 7, Ingresos: 1 }] }, /Región.*texto/],
  "fila repetida": [{ rows: [{ Región: "Madrid", Ingresos: 1 }, { Región: "Madrid", Ingresos: 2 }] }, /repetid/],
  "mes sin el formato acordado": [{ type: "line", x: "Mes", rows: [{ Mes: "enero", Ingresos: 1 }] }, /Mes.*AAAA-MM/],
  "serie igual que el eje": [{ series: "Región" }, /serie/],
  "apiladas sin serie": [{ type: "stackedColumn" }, /serie/],
  "circular con series": [{ type: "pie", series: "Producto", rows: [{ Región: "Madrid", Producto: "Ratón", Ingresos: 1 }] }, /circular/],
  "circular con demasiadas partes": [{ type: "pie", rows: Array.from({ length: 7 }, (_, i) => ({ Región: `R${i}`, Ingresos: 1 })) }, /circular/],
  "circular con negativos": [{ type: "pie", y: "Margen", rows: [{ Región: "Madrid", Margen: -1 }] }, /circular/],
  "porcentaje en lugar de fracción": [{ y: "Margen %", rows: [{ Región: "Madrid", "Margen %": 25.3 }] }, /fracción/],
};
for (const [name, [block, reason]] of Object.entries(OUT_OF_CONTRACT)) {
  test(`fuera de contrato: ${name}`, () => rejected(read(block), reason));
}

test("un número que no cabe no se convierte en infinito", () => {
  rejected(readAnswer(answer(VALID).replace("10.5", "1e999"), { simulated: true }), /contrato|número/);
});

// Respuesta real del Data Agent (18 de diciembre de 2026): nombra cada columna con su tabla delante, como en DAX.
const REAL = `Madrid generated the highest 2025 revenue.

\`\`\`json
{
  "version": "1.0",
  "type": "stackedColumn",
  "title": "Revenue by region and product",
  "x": "Región Región",
  "y": "Ingresos",
  "series": "Producto Producto",
  "rows": [
    {"Región Región": "Andalucía", "Producto Producto": "Portátil", "Ingresos": 79487.73999999995},
    {"Región Región": "Madrid", "Producto Producto": "Portátil", "Ingresos": 138788.80999999997}
  ],
  "truncated": false
}
\`\`\`

File(s) revenue_region_product_2025.csv were generated as a result of the query.`;

test("una columna con el nombre de su tabla delante cuenta como la columna, sin tocar las cifras", () => {
  const result = readAnswer(REAL, { simulated: false });
  assert.equal(result.reason, null);
  assert.equal(result.chart?.x, "Región");
  assert.equal(result.chart?.series, "Producto");
  assert.deepEqual(result.chart?.rows, [
    { Región: "Andalucía", Producto: "Portátil", Ingresos: 79487.73999999995 },
    { Región: "Madrid", Producto: "Portátil", Ingresos: 138788.80999999997 },
  ]);
});

test("solo se quita el nombre de una tabla del modelo", () => {
  rejected(read({ x: "Zona Región", rows: [{ "Zona Región": "Madrid", Ingresos: 20 }] }), /contrato/);
  rejected(read({ x: "Región", rows: [{ "Región Región": "Madrid", Ingresos: 20 }] }), /columnas/);
});
