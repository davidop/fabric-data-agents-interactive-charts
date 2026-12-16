import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { after, before, test } from "node:test";

import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";

import { adapterFor, type DataAgent } from "../src/adapters/index.ts";
import { fixture } from "../src/adapters/fixture.ts";
import { listen } from "../src/http.ts";
import { solution } from "./contract.ts";

const servers: Awaited<ReturnType<typeof listen>>[] = [];

async function connect(agent: DataAgent) {
  const server = await listen(agent, { port: 0, widget: "<!doctype html><title>Widget</title>" });
  servers.push(server);
  const url = new URL(`http://127.0.0.1:${(server.address() as AddressInfo).port}/mcp`);
  const client = new Client({ name: "pruebas", version: "1.0.0" });
  await client.connect(new StreamableHTTPClientTransport(url));
  return { client, url };
}

let client: Client;
let url: URL;
before(async () => ({ client, url } = await connect(fixture)));
after(() => servers.forEach((server) => { server.closeAllConnections(); server.close(); }));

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
  assert.equal((contents[0] as { text: string }).text, "<!doctype html><title>Widget</title>");
});

test("una pregunta con datos devuelve el gráfico, etiquetado como simulado", async () => {
  const result = await ask("¿Cómo evolucionaron los ingresos mes a mes en 2025?");
  assert.ok(!result.isError);
  const { chart, reason } = result.structuredContent as { chart: any; reason: string | null };
  assert.equal(chart.rows.length, 12);
  assert.equal(chart.source.simulated, true);
  assert.equal(reason, null);
  assert.match(JSON.stringify(result.content), /Datos simulados/);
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
  const broken: DataAgent = { simulated: false, ask: async () => { throw new Error("token secreto"); } };
  const result = await ask("¿Ventas?", (await connect(broken)).client);
  assert.equal(result.isError, true);
  assert.doesNotMatch(JSON.stringify(result), /secreto/);
  assert.equal(log.mock.callCount(), 1);
});

test("rechaza preguntas vacías o enormes", async () => {
  for (const question of ["   ", "a".repeat(1001)]) assert.equal((await ask(question)).isError, true);
});

test("atiende también a clientes con el protocolo anterior", async () => {
  const response = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json, text/event-stream" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "x", version: "1" } } }),
  });
  assert.equal(response.status, 200);
  assert.match(await response.text(), /"protocolVersion":"2025-06-18"/);
});

test("solo acepta peticiones locales a /mcp", async () => {
  const { request } = await import("node:http");
  const status = (path: string, headers: Record<string, string>) => new Promise<number | undefined>((resolve, reject) => {
    request({ host: url.hostname, port: url.port, path, method: "POST", headers }, (response) => { response.resume(); resolve(response.statusCode); }).on("error", reject).end("{}");
  });
  assert.equal(await status("/otra", {}), 404);
  assert.equal(await status("/mcp", { host: "ejemplo.com" }), 403);
  assert.equal(await status("/mcp", { origin: "https://ejemplo.com" }), 403);
});

test("por defecto usa las respuestas preparadas, y no arranca con Fabric sin terminar", () => {
  assert.equal(solution.mcp.default_adapter, "fixture");
  assert.equal(adapterFor(undefined), fixture);
  assert.equal(adapterFor("fixture"), fixture);
  assert.throws(() => adapterFor("fabric"), /todavía no está disponible/);
  assert.throws(() => adapterFor("otro"), /no existe/);
});
