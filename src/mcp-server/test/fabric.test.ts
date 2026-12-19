import assert from "node:assert/strict";
import { request as httpRequest } from "node:http";
import type { AddressInfo } from "node:net";
import { after, beforeEach, test } from "node:test";

import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import { OAuthError } from "@modelcontextprotocol/server";

import { fabric } from "../src/adapters/fabric.ts";
import type { DataAgent } from "../src/adapters/index.ts";
import { listen } from "../src/http.ts";
import { cloud, env, userToken } from "./cloud.ts";
import { solution } from "./contract.ts";

const fake = cloud();
const agent = fabric(env, fake.fetch);
const server = await listen(agent, { port: 0, widget: "<!doctype html>" });
const origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
const METADATA = "https://graficos.example.com/.well-known/oauth-protected-resource/mcp";
const SCOPE = `api://${env.ENTRA_CLIENT_ID}/mcp.access`;

beforeEach(() => Object.assign(fake.state, { agentTokens: [], exchangeError: null, entraDown: false, agentFails: false }));
after(() => { server.closeAllConnections(); server.close(); });

/** Una petición MCP cualquiera, para mirar la respuesta HTTP. */
const post = (token?: string) => fetch(`${origin}/mcp`, {
  method: "POST",
  headers: { "content-type": "application/json", accept: "application/json, text/event-stream", ...(token && { authorization: `Bearer ${token}` }) },
  body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "x", version: "1" } } }),
});

async function askAs(person: string) {
  const token = await userToken(person);
  const client = new Client({ name: "pruebas", version: "1.0.0" });
  await client.connect(new StreamableHTTPClientTransport(new URL(`${origin}/mcp`), { authProvider: { token: async () => token } }));
  const result = await client.callTool({ name: solution.mcp.tool, arguments: { question: "Compara los ingresos de 2025 por región." } });
  await client.close();
  return { result, token };
}
const rowsOf = (result: { structuredContent?: unknown }) => (result.structuredContent as any).chart.rows.map((row: any) => row.Región);

test("no arranca si falta configuración, y dice cuál", () => {
  for (const name of Object.keys(env)) {
    assert.throws(() => fabric({ ...env, [name]: "" }, fake.fetch), new RegExp(name));
  }
  assert.throws(() => fabric({}, fake.fetch), new RegExp(Object.keys(env).join(".*")));
});

test("no arranca si la dirección del Data Agent no es de Fabric o la pública no es https", () => {
  for (const url of ["http://api.fabric.microsoft.com/x", "https://ejemplo.com/x", "https://fabric.microsoft.com.ejemplo.com/x", "https://malfabric.microsoft.com/x", "x"]) {
    assert.throws(() => fabric({ ...env, DATA_AGENT_MCP_URL: url }, fake.fetch), /DATA_AGENT_MCP_URL/);
  }
  for (const url of ["http://graficos.example.com", "x"]) {
    assert.throws(() => fabric({ ...env, PUBLIC_URL: url }, fake.fetch), /PUBLIC_URL/);
  }
});

test("el servidor no arranca sin control de acceso", async () => {
  const started = listen({ ask: async () => "" } as unknown as DataAgent, { port: 0, widget: "" });
  await assert.rejects(started.then((open) => open.close()), /acceso/);
});

test("sin token responde 401 e indica dónde iniciar sesión", async () => {
  const response = await post();
  assert.equal(response.status, 401);
  const challenge = response.headers.get("www-authenticate")!;
  assert.match(challenge, /^Bearer /);
  assert.ok(challenge.includes(`resource_metadata="${METADATA}"`), challenge);
  assert.ok(challenge.includes(`scope="${SCOPE}"`), challenge);
});

test("publica los metadatos de acceso sin pedir token", async () => {
  for (const path of ["/.well-known/oauth-protected-resource/mcp", "/.well-known/oauth-protected-resource"]) {
    const response = await fetch(origin + path);
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {
      resource: "https://graficos.example.com/mcp",
      authorization_servers: [`https://login.microsoftonline.com/${env.ENTRA_TENANT_ID}/v2.0`],
      scopes_supported: [SCOPE],
      bearer_methods_supported: ["header"],
    });
  }
});

test("rechaza tokens que no son para este servidor, sin llamar a Fabric", async () => {
  const bad: [string, number, string][] = [
    ["caducado", 401, await userToken("ana", { expires: "-1m" })],
    ["para otra aplicación", 401, await userToken("ana", { audience: "https://api.fabric.microsoft.com" })],
    ["de otro tenant", 401, await userToken("ana", { issuer: "https://login.microsoftonline.com/otro/v2.0" })],
    ["con otra firma", 401, await userToken("ana", { forged: true })],
    ["que no es un JWT", 401, "hola"],
    ["sin el permiso", 403, await userToken("ana", { claims: { scp: "otro.permiso" } })],
    ["de aplicación, sin persona", 403, await userToken("ana", { claims: { scp: undefined, roles: ["mcp.access"] } })],
  ];
  for (const [name, status, token] of bad) assert.equal((await post(token)).status, status, `token ${name}`);
  assert.deepEqual(fake.state.agentTokens, []);
});

test("cada persona ve solo sus datos, también a la vez", async () => {
  const [ana, luis, again] = await Promise.all([askAs("ana"), askAs("luis"), askAs("ana")]);
  assert.deepEqual(rowsOf(ana.result), ["Madrid"]);
  assert.deepEqual(rowsOf(luis.result), ["Cataluña"]);
  assert.deepEqual(rowsOf(again.result), ["Madrid"]);
});

test("a Fabric llega el token canjeado, nunca el que recibe el servidor", async () => {
  const { token } = await askAs("ana");
  assert.ok(fake.state.agentTokens.length > 0);
  assert.deepEqual([...new Set(fake.state.agentTokens)], ["Bearer fabric:ana"]);
  assert.ok(!fake.state.agentTokens.some((header) => header!.includes(token)));
});

test("una respuesta de Fabric lleva el agente como origen y no se presenta como simulada", async () => {
  const { result } = await askAs("ana");
  assert.deepEqual((result.structuredContent as any).chart.source, { agent: "da_ventas" });
  assert.doesNotMatch(JSON.stringify(result.content), /simulado/i);
});

test("si la persona tiene que dar su consentimiento, responde 401", async () => {
  for (const code of ["interaction_required", "invalid_grant"]) {
    fake.state.exchangeError = code;
    const response = await post(await userToken("ana"));
    assert.equal(response.status, 401, code);
    assert.ok(response.headers.get("www-authenticate")!.includes(METADATA));
    assert.doesNotMatch(await response.text(), /AADSTS/);
  }
  assert.deepEqual(fake.state.agentTokens, []);
});

test("un fallo de Entra o de la configuración es un error del servidor, sin detalle ni secretos", async (t) => {
  const log = t.mock.method(console, "error", () => {});
  const token = await userToken("ana");
  const check = async () => {
    const response = await post(token);
    assert.equal(response.status, 500);
    assert.doesNotMatch(await response.text(), /AADSTS|invalid_client/);
  };
  fake.state.exchangeError = "invalid_client";
  await check();
  fake.state.exchangeError = null;
  fake.state.entraDown = true;
  await check();
  assert.equal(log.mock.callCount(), 2);
  const logged = log.mock.calls.map((call) => call.arguments.map(String).join(" ")).join("\n");
  assert.match(logged, /invalid_client/);
  assert.ok(!logged.includes(token) && !logged.includes(env.ENTRA_CLIENT_SECRET));
});

test("si Entra no entrega sus claves, no culpa al token", async () => {
  const down = fabric(env, async () => new Response(null, { status: 503 }));
  await assert.rejects(down.access!.verifier.verifyAccessToken(await userToken("ana")), (error) => !(error instanceof OAuthError));
});

test("si el Data Agent falla, no se filtra el detalle", async (t) => {
  const log = t.mock.method(console, "error", () => {});
  fake.state.agentFails = true;
  const { result } = await askAs("ana");
  assert.equal(result.isError, true);
  assert.doesNotMatch(JSON.stringify(result), /detalle interno/);
  assert.equal(log.mock.callCount(), 1);
});

test("sin la identidad de una persona no se pregunta a Fabric", async () => {
  await assert.rejects(agent.ask("¿Ventas?"), /identidad/);
  assert.deepEqual(fake.state.agentTokens, []);
});

test("acepta peticiones a su dirección pública, y a ninguna otra", async () => {
  const status = (headers: Record<string, string>) => new Promise<number | undefined>((resolve, reject) => {
    httpRequest(`${origin}/mcp`, { method: "POST", headers }, (response) => { response.resume(); resolve(response.statusCode); }).on("error", reject).end("{}");
  });
  assert.equal(await status({ host: "graficos.example.com" }), 401);
  assert.equal(await status({ host: "ejemplo.com" }), 403);
  assert.equal(await status({ host: "graficos.example.com", origin: "https://ejemplo.com" }), 403);
});
