/** Un cliente MCP conectado al servidor sin HTTP ni autenticación, para probar la herramienta por sí sola. */
import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import { createMcpHandler } from "@modelcontextprotocol/server";

import type { DataAgent } from "../src/adapters/index.ts";
import { createServer } from "../src/server.ts";

export async function connectInMemory(ask: DataAgent["ask"], widget = "<!doctype html>"): Promise<Client> {
  const handler = createMcpHandler(() => createServer({ ask }, widget));
  // La identidad que en producción añade la comprobación del token.
  const authInfo = { token: "token-de-copilot", clientId: "copilot", scopes: ["mcp.access"], extra: { agentToken: "token-de-fabric" } };
  const fetch: typeof globalThis.fetch = async (input, init) => handler.fetch(new Request(input, init), { authInfo });
  const client = new Client({ name: "pruebas", version: "1.0.0" });
  await client.connect(new StreamableHTTPClientTransport(new URL("http://memoria/mcp"), { fetch }));
  return client;
}
