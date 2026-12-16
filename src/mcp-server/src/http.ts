import { once } from "node:events";
import { createServer as createHttpServer, type Server } from "node:http";

import { localhostHostValidation, localhostOriginValidation, toNodeHandler } from "@modelcontextprotocol/node";
import { createMcpHandler } from "@modelcontextprotocol/server";

import type { DataAgent } from "./adapters/index.ts";
import { createServer } from "./server.ts";

/** Sirve el MCP en http://127.0.0.1:<port>/mcp. Solo escucha en el propio equipo. */
export async function listen(agent: DataAgent, { port, widget }: { port: number; widget: string }): Promise<Server> {
  const handle = toNodeHandler(createMcpHandler(() => createServer(agent, widget)));
  const validHost = localhostHostValidation();
  const validOrigin = localhostOriginValidation();

  const server = createHttpServer((request, response) => {
    if (!validHost(request, response) || !validOrigin(request, response)) return;
    if (request.url?.split("?")[0] !== "/mcp") {
      response.writeHead(404).end();
      return;
    }
    void handle(request, response);
  });
  server.listen(port, "127.0.0.1");
  await once(server, "listening");
  return server;
}
