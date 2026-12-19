/**
 * Host de pruebas del widget: sirve la página, le habla al servidor MCP como cliente y responde con datos de prueba
 * calculados a partir del CSV (`answers/`). No usa Copilot ni Fabric y no se usa en la demo.
 */
import { once } from "node:events";
import { readdirSync, readFileSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";

import { build } from "esbuild";

import { connectInMemory } from "../../mcp-server/test/memory.ts";

// Más estricta que la de Copilot: ni red ni eval.
const WIDGET_CSP = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:";
const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

/** Cada archivo lleva la pregunta en la primera línea y, debajo, la respuesta que daría el Data Agent. */
const ANSWERS = readdirSync(new URL("answers/", import.meta.url)).filter((name) => name.endsWith(".md")).sort().map((name) => {
  const [heading = "", ...rest] = read(`answers/${name}`).split(/\r?\n/);
  return { id: name.replace(".md", ""), question: heading.replace(/^# /, ""), answer: rest.join("\n").trim() };
});

export async function startHost({ port }: { port: number }) {
  const client = await connectInMemory(
    async (question) => ANSWERS.find((item) => item.question === question)?.answer ?? "No hay datos de prueba para esa pregunta.",
    read("../dist/widget.html"),
  );
  const { tools: [tool] } = await client.listTools();
  const { resourceUri } = tool!._meta!.ui as { resourceUri: string };
  const { contents: [resource] } = await client.readResource({ uri: resourceUri });
  const questions = ANSWERS.map(({ id, question }) => ({ id, question }));
  const { outputFiles: [script] } = await build({
    entryPoints: ["test/host-page.ts"], absWorkingDir: `${import.meta.dirname}/..`,
    bundle: true, write: false, format: "esm",
  });

  const server = createServer(async (request, response) => {
    const url = new URL(request.url!, "http://127.0.0.1");
    const send = (type: string, body: string, headers = {}) => response.writeHead(200, { "content-type": `${type}; charset=utf-8`, ...headers }).end(body);
    if (url.pathname === "/") return send("text/html", read("host.html"));
    if (url.pathname === "/host.js") return send("text/javascript", script!.text);
    if (url.pathname === "/widget") return send("text/html", (resource as { text: string }).text, { "content-security-policy": WIDGET_CSP });
    if (url.pathname === "/questions") return send("application/json", JSON.stringify(questions));
    if (url.pathname === "/ask") {
      const result = await client.callTool({ name: tool!.name, arguments: { question: url.searchParams.get("question") } });
      return send("application/json", JSON.stringify(result));
    }
    response.writeHead(204).end();
  });
  server.listen(port, "127.0.0.1");
  await once(server, "listening");

  return {
    url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
    async close() {
      await client.close();
      server.closeAllConnections();
      server.close();
    },
  };
}
