/** Host de pruebas: arranca el servidor MCP, le habla como cliente y sirve la página. No usa Copilot ni Fabric. */
import { once } from "node:events";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";

import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import { build } from "esbuild";

import { adapterFor } from "../../mcp-server/src/adapters/index.ts";
import { listen } from "../../mcp-server/src/http.ts";

// Más estricta que la de Copilot: ni red ni eval.
const WIDGET_CSP = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:";
const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");
const address = (server: { address(): unknown }) => `http://127.0.0.1:${(server.address() as AddressInfo).port}`;

export async function startHost({ port }: { port: number }) {
  const mcp = await listen(adapterFor(), { port: 0, widget: read("../dist/widget.html") });
  const client = new Client({ name: "host-de-pruebas", version: "1.0.0" });
  await client.connect(new StreamableHTTPClientTransport(new URL(`${address(mcp)}/mcp`)));

  const { tools: [tool] } = await client.listTools();
  const { resourceUri } = tool!._meta!.ui as { resourceUri: string };
  const { contents: [resource] } = await client.readResource({ uri: resourceUri });
  const questions = ["Q1", "Q2", "Q3", "Q4", "Q5", "Q6"].map((id) => ({
    id,
    question: read(`../../mcp-server/fixtures/${id}.md`).split(/\r?\n/)[0]!.replace("# ", ""),
  }));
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
    url: address(server),
    async close() {
      await client.close();
      for (const item of [server, mcp]) { item.closeAllConnections(); item.close(); }
    },
  };
}

if (import.meta.main) {
  const { url } = await startHost({ port: Number(process.env.PORT ?? 3001) });
  console.log(`Host de pruebas en ${url} · datos simulados`);
}
