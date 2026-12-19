/** Dónde escucha el servidor y qué direcciones acepta, en local y alojado fuera. */
import assert from "node:assert/strict";
import { request } from "node:http";
import type { AddressInfo } from "node:net";
import { after, test } from "node:test";

import { fabric } from "../src/adapters/fabric.ts";
import { listen } from "../src/http.ts";
import { network } from "../src/network.ts";
import { cloud, env } from "./cloud.ts";

// La dirección de la autenticación es otra, para ver solo el efecto de HOST y PUBLIC_URL.
const agent = fabric({ ...env, PUBLIC_URL: "https://interno.example.net" }, cloud().fetch);

const servers: Awaited<ReturnType<typeof listen>>[] = [];
after(() => servers.forEach((server) => { server.closeAllConnections(); server.close(); }));

async function start(env: NodeJS.ProcessEnv) {
  const server = await listen(agent, { ...network({ PORT: "0", ...env }), widget: "<!doctype html>" });
  servers.push(server);
  return server.address() as AddressInfo;
}

/** El código de respuesta a un cliente que llega con esas cabeceras. Un 401 ya ha pasado los controles de dirección. */
const status = (port: number, headers: Record<string, string>) => new Promise<number | undefined>((resolve, reject) => {
  request({ host: "127.0.0.1", port, path: "/mcp", method: "POST", headers }, (response) => { response.resume(); resolve(response.statusCode); })
    .on("error", reject)
    .end("{}");
});

test("sin configurar nada, solo escucha en el propio equipo, en el puerto 3000", () => {
  assert.deepEqual(network({}), { port: 3000, host: "127.0.0.1", publicUrl: undefined });
  // Es lo que deja una plantilla .env sin rellenar.
  assert.deepEqual(network({ PORT: "", HOST: "", PUBLIC_URL: "" }), { port: 3000, host: "127.0.0.1", publicUrl: undefined });
});

test("HOST cambia dónde escucha, pero no qué direcciones acepta", async () => {
  const { address, port } = await start({ HOST: "0.0.0.0" });
  assert.equal(address, "0.0.0.0");
  assert.equal(await status(port, { host: "graficos.example.com" }), 403);
});

test("PUBLIC_URL añade esa dirección y ninguna más", async () => {
  const { address, port } = await start({ PUBLIC_URL: "https://graficos.example.com" });
  assert.equal(address, "127.0.0.1");
  assert.notEqual(await status(port, { host: "graficos.example.com" }), 403);
  assert.notEqual(await status(port, { host: "graficos.example.com", origin: "https://graficos.example.com" }), 403);
  assert.equal(await status(port, { host: "otra.example.com" }), 403);
  assert.equal(await status(port, { host: "graficos.example.com.otra.com" }), 403);
  assert.equal(await status(port, { host: "graficos.example.com", origin: "https://otra.example.com" }), 403);
});

test("PUBLIC_URL debe ser https", () => {
  for (const PUBLIC_URL of ["http://graficos.example.com", "graficos.example.com"]) assert.throws(() => network({ PUBLIC_URL }), /PUBLIC_URL debe ser una dirección https/);
});
