import { once } from "node:events";
import { createServer as createHttpServer, type IncomingMessage, type Server, type ServerResponse } from "node:http";

import { hostHeaderValidation, originValidation, toNodeHandler } from "@modelcontextprotocol/node";
import {
  type AuthInfo, bearerAuthChallengeResponse, createMcpHandler, getOAuthProtectedResourceMetadataUrl,
  localhostAllowedHostnames, OAuthError, verifyBearerToken,
} from "@modelcontextprotocol/server";

import type { DataAgent } from "./adapters/index.ts";
import type { Access } from "./entra.ts";
import type { Network } from "./network.ts";
import { createServer } from "./server.ts";

const METADATA_PATH = "/.well-known/oauth-protected-resource";

/**
 * Sirve el MCP en http://<host>:<port>/mcp. Solo acepta direcciones locales y la pública que se haya declarado; el
 * https lo pone quien esté delante. Con datos reales, cada petición debe traer el token de una persona.
 */
export async function listen(agent: DataAgent, { port, host = "127.0.0.1", publicUrl, widget }: Partial<Network> & { widget: string }): Promise<Server> {
  const { access } = agent;
  if (!agent.simulated && !access) throw new Error("No se pueden servir datos reales sin control de acceso.");

  const handle = toNodeHandler(createMcpHandler(() => createServer(agent, widget)));
  const hostnames = [...localhostAllowedHostnames(), ...[access?.resource, publicUrl].flatMap((url) => url?.hostname ?? [])];
  const validHost = hostHeaderValidation(hostnames);
  const validOrigin = originValidation(hostnames);

  const server = createHttpServer(async (request: IncomingMessage & { auth?: AuthInfo }, response) => {
    if (!validHost(request, response) || !validOrigin(request, response)) return;
    const path = request.url?.split("?")[0];
    if (access && (path === METADATA_PATH || path === `${METADATA_PATH}/mcp`)) return send(response, metadata(access));
    if (path !== "/mcp") {
      response.writeHead(404).end();
      return;
    }
    if (access) {
      try {
        request.auth = await verifyBearerToken(request.headers.authorization, access);
      } catch (error) {
        if (!(error instanceof OAuthError)) console.error("No se ha podido comprobar el acceso:", error);
        const resourceMetadataUrl = getOAuthProtectedResourceMetadataUrl(access.resource);
        return send(response, bearerAuthChallengeResponse(error, { requiredScopes: [access.scope], resourceMetadataUrl }));
      }
    }
    await handle(request, response);
  });
  server.listen(port, host);
  await once(server, "listening");
  return server;
}

/** Le dice al cliente dónde iniciar sesión y qué permiso pedir (RFC 9728). */
const metadata = ({ resource, authorizationServer, scope }: Access) => Response.json({
  resource: resource.href,
  authorization_servers: [authorizationServer],
  scopes_supported: [scope],
  bearer_methods_supported: ["header"],
});

async function send(response: ServerResponse, answer: Response): Promise<void> {
  response.writeHead(answer.status, Object.fromEntries(answer.headers)).end(await answer.text());
}
