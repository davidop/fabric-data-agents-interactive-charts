import assert from "node:assert/strict";
import { test } from "node:test";

import { fixture } from "../src/adapters/fixture.ts";
import { readAnswer } from "../src/chart-spec.ts";

test("reconoce la pregunta sin tildes, signos ni mayúsculas", async () => {
  const exact = await fixture.ask("Compara los ingresos de 2025 por región.");
  assert.equal(await fixture.ask("  compara los ingresos de 2025 por region "), exact);
});

test("ante una pregunta desconocida no improvisa: dice cuáles sabe responder", async () => {
  const { chart, text } = readAnswer(await fixture.ask("¿Cuál es el mejor vendedor?"), { simulated: true });
  assert.equal(chart, null);
  assert.match(text, /Compara los ingresos de 2025 por región/);
});

test("reconoce también la pregunta en inglés, como la envía el agente al Data Agent", async () => {
  const spanish = await fixture.ask("¿Qué peso tiene cada producto en los ingresos?");
  assert.equal(await fixture.ask("What share of revenue does each product have?"), spanish);
  assert.doesNotMatch(spanish, /^# /m);
});
