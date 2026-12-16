import assert from "node:assert/strict";
import { test } from "node:test";

import { fixture } from "../src/adapters/fixture.ts";
import { readAnswer } from "../src/chart-spec.ts";
import { sales, solution } from "./contract.ts";

type Dimension = "Mes" | "Región" | "Producto";
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

for (const { id, question, chart: type, measure, dimensions, rows } of solution.demo_questions) {
  test(`${id}: ${question}`, async () => {
    const { chart, text, reason } = readAnswer(await fixture.ask(question), { simulated: fixture.simulated });
    assert.notEqual(text, "");
    if (type === null) {
      assert.equal(chart, null);
      assert.ok(reason);
      return;
    }
    assert.ok(chart, reason ?? "");
    assert.equal(chart.type, type);
    assert.equal(chart.y, measure);
    assert.deepEqual([chart.x, chart.series].filter(Boolean), dimensions);
    assert.equal(chart.rows.length, rows);

    for (const row of chart.rows) {
      const cell = sales.filter((sale) => dimensions.every((name) => sale[name as Dimension] === row[name]));
      const income = sum(cell.map((sale) => sale.income));
      const expected = measure === "Margen %" ? 1 - sum(cell.map((sale) => sale.cost)) / income : income;
      const tolerance = measure === "Margen %" ? 0.0001 : 0.01;
      assert.ok(Math.abs(Number(row[measure]) - expected) < tolerance, `${JSON.stringify(row)} ≠ ${expected}`);
    }
  });
}
