import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { after, before, test } from "node:test";

import type { Client } from "@modelcontextprotocol/client";

import { fabric } from "../src/adapters/fabric.ts";
import type { DataAgent } from "../src/adapters/index.ts";
import { listen } from "../src/http.ts";
import { cloud, env, userToken } from "./cloud.ts";
import { solution } from "./contract.ts";
import { connectInMemory } from "./memory.ts";

const WIDGET = "<!doctype html><title>Widget</title>";
const DATA = {
  version: "1.0", type: "column", title: "Ingresos por región", x: "Región", y: "Ingresos", series: null,
  rows: [{ Región: "Madrid", Ingresos: 244813.2 }, { Región: "Cataluña", Ingresos: 189743.1 }], truncated: false,
};

/** Responde como el Data Agent real: una frase y, si hay datos, un bloque JSON. Anota con qué identidad le preguntan. */
const tokens: (string | undefined)[] = [];
const agent: DataAgent["ask"] = async (question, agentToken) => {
  tokens.push(agentToken);
  if (/2027/.test(question)) return "I can't answer that: the model has no forecasts.";
  return `Madrid leads.\n\n\`\`\`json\n${JSON.stringify(DATA)}\n\`\`\``;
};

let client: Client;
before(async () => { client = await connectInMemory(agent, WIDGET); });
after(() => client.close());

const ask = (question: string, from = client) => from.callTool({ name: solution.mcp.tool, arguments: { question } });

test("expone una sola herramienta, de solo lectura, que recibe solo la pregunta", async () => {
  const { tools } = await client.listTools();
  assert.deepEqual(tools.map((tool) => tool.name), [solution.mcp.tool]);
  const [tool] = tools;
  assert.deepEqual(Object.keys(tool!.inputSchema.properties ?? {}), ["question"]);
  assert.deepEqual(tool!.inputSchema.required, ["question"]);
  assert.equal(tool!.annotations?.readOnlyHint, true);
  assert.ok(tool!.description!.length <= 1024, "Copilot ignora lo que pase de 1.024 caracteres");
});

test("la herramienta declara su interfaz y el servidor la entrega", async () => {
  const { tools: [tool] } = await client.listTools();
  const { resourceUri } = tool!._meta!.ui as { resourceUri: string };
  assert.match(resourceUri, /^ui:\/\//);
  const { contents } = await client.readResource({ uri: resourceUri });
  assert.equal(contents.length, 1);
  assert.equal(contents[0]!.mimeType, "text/html;profile=mcp-app");
  assert.equal((contents[0] as { text: string }).text, WIDGET);
});

test("una pregunta con datos devuelve el gráfico, preguntando con la identidad de la persona", async () => {
  tokens.length = 0;
  const result = await ask("Compara los ingresos de 2025 por región.");
  assert.ok(!result.isError);
  const { chart, reason } = result.structuredContent as { chart: any; reason: string | null };
  assert.deepEqual(chart.rows, DATA.rows);
  assert.deepEqual(chart.source, { agent: "da_ventas" });
  assert.equal(reason, null);
  assert.deepEqual(tokens, ["token-de-fabric"]);
  assert.doesNotMatch(JSON.stringify(result.content), /simulad/i);
});

test("una pregunta sin respuesta devuelve el texto y el motivo", async () => {
  const result = await ask("¿Qué ventas tendremos en 2027?");
  assert.ok(!result.isError);
  const { chart, reason } = result.structuredContent as { chart: unknown; reason: string };
  assert.equal(chart, null);
  assert.match(JSON.stringify(result.content), new RegExp(reason));
});

test("si el agente falla, no se filtra el detalle", async (t) => {
  const log = t.mock.method(console, "error", () => {});
  const broken = await connectInMemory(async () => { throw new Error("token secreto"); });
  const result = await ask("¿Ventas?", broken);
  await broken.close();
  assert.equal(result.isError, true);
  assert.doesNotMatch(JSON.stringify(result), /secreto/);
  assert.equal(log.mock.callCount(), 1);
});

test("rechaza preguntas vacías o enormes", async () => {
  for (const question of ["   ", "a".repeat(1001)]) assert.equal((await ask(question)).isError, true);
});

test("por HTTP, atiende también a clientes con el protocolo anterior y solo acepta peticiones locales a /mcp", async () => {
  const fake = cloud();
  const server = await listen(fabric(env, fake.fetch), { port: 0, widget: WIDGET });
  try {
    const url = new URL(`http://127.0.0.1:${(server.address() as AddressInfo).port}/mcp`);
    const response = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json, text/event-stream", authorization: `Bearer ${await userToken("ana")}` },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "x", version: "1" } } }),
    });
    assert.equal(response.status, 200);
    assert.match(await response.text(), /"protocolVersion":"2025-06-18"/);

    const { request } = await import("node:http");
    const status = (path: string, headers: Record<string, string>) => new Promise<number | undefined>((resolve, reject) => {
      request({ host: url.hostname, port: url.port, path, method: "POST", headers }, (reply) => { reply.resume(); resolve(reply.statusCode); }).on("error", reject).end("{}");
    });
    assert.equal(await status("/otra", {}), 404);
    assert.equal(await status("/mcp", { host: "ejemplo.com" }), 403);
    assert.equal(await status("/mcp", { origin: "https://ejemplo.com" }), 403);
  } finally {
    server.closeAllConnections();
    server.close();
  }
});
