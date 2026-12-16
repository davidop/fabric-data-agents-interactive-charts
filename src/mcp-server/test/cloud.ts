/** Microsoft Entra y el Data Agent, simulados en memoria. Nada sale a la red: otra dirección hace fallar la prueba. */
import { createMcpHandler, McpServer } from "@modelcontextprotocol/server";
import { createLocalJWKSet, exportJWK, generateKeyPair, jwtVerify, SignJWT } from "jose";
import { z } from "zod";

import { sales } from "./contract.ts";

const TENANT = "11111111-1111-1111-1111-111111111111";
const CLIENT = "22222222-2222-2222-2222-222222222222";
const ISSUER = `https://login.microsoftonline.com/${TENANT}/v2.0`;

export const env = {
  ENTRA_TENANT_ID: TENANT,
  ENTRA_CLIENT_ID: CLIENT,
  ENTRA_CLIENT_SECRET: "valor-de-prueba",
  DATA_AGENT_MCP_URL: "https://api.fabric.microsoft.com/v1/mcp/workspaces/w/dataagents/a/agent",
  PUBLIC_URL: "https://graficos.example.com",
};

/** La región que deja ver a cada persona la seguridad del modelo semántico. */
const REGIONS: Record<string, string> = { ana: "Madrid", luis: "Cataluña" };

const keys = await generateKeyPair("RS256");
const otherKeys = await generateKeyPair("RS256");
const jwks = { keys: [{ ...(await exportJWK(keys.publicKey)), kid: "k1", alg: "RS256", use: "sig" }] };

/** El token que Copilot manda al servidor MCP en nombre de una persona. */
export function userToken(person: string, change: { claims?: object; issuer?: string; audience?: string; expires?: string; forged?: boolean } = {}) {
  return new SignJWT({ oid: person, azp: "copilot", scp: "mcp.access", ...change.claims })
    .setProtectedHeader({ alg: "RS256", kid: "k1" })
    .setIssuer(change.issuer ?? ISSUER)
    .setAudience(change.audience ?? CLIENT)
    .setIssuedAt()
    .setExpirationTime(change.expires ?? "1h")
    .sign(change.forged ? otherKeys.privateKey : keys.privateKey);
}

export function cloud() {
  const state = {
    /** Cabeceras Authorization que ha recibido el Data Agent. */
    agentTokens: [] as (string | null)[],
    /** Si tiene valor, Entra rechaza el intercambio con este código. */
    exchangeError: null as string | null,
    entraDown: false,
    agentFails: false,
  };

  const agent = createMcpHandler(({ authInfo }) => {
    const server = new McpServer({ name: "data-agent", version: "1.0.0" });
    server.registerTool("da_ventas_tool", { inputSchema: z.object({ userQuestion: z.string() }) }, async () => {
      if (state.agentFails) return { isError: true, content: [{ type: "text", text: "detalle interno" }] };
      const region = REGIONS[authInfo!.token]!;
      const total = sales.filter((sale) => sale.Región === region).reduce((sum, sale) => sum + sale.income, 0);
      const data = {
        version: "1.0", type: "column", title: "Ingresos por región", x: "Región", y: "Ingresos", series: null,
        rows: [{ Región: region, Ingresos: Math.round(total * 100) / 100 }], truncated: false,
      };
      return { content: [{ type: "text", text: `Ingresos de ${region}.` }, { type: "text", text: `\`\`\`json\n${JSON.stringify(data)}\n\`\`\`` }] };
    });
    return server;
  });

  async function exchange(form: URLSearchParams) {
    const reply = (status: number, body: object) => Response.json(body, { status });
    if (state.entraDown) return reply(503, {});
    if (state.exchangeError) return reply(400, { error: state.exchangeError, error_description: "AADSTS65001: texto con detalle" });
    const expected = {
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      client_id: CLIENT,
      client_secret: env.ENTRA_CLIENT_SECRET,
      scope: "https://api.fabric.microsoft.com/.default",
      requested_token_use: "on_behalf_of",
    };
    for (const [name, value] of Object.entries(expected)) if (form.get(name) !== value) return reply(401, { error: "invalid_client" });
    const { payload } = await jwtVerify(form.get("assertion")!, createLocalJWKSet(jwks), { audience: CLIENT });
    return reply(200, { access_token: `fabric:${payload.oid}`, token_type: "Bearer", expires_in: 3600 });
  }

  const fakeFetch: typeof fetch = async (input, init) => {
    const request = new Request(input, init);
    if (request.url === `https://login.microsoftonline.com/${TENANT}/discovery/v2.0/keys`) return Response.json(jwks);
    if (request.url === `https://login.microsoftonline.com/${TENANT}/oauth2/v2.0/token`) return exchange(new URLSearchParams(await request.text()));
    if (request.url === env.DATA_AGENT_MCP_URL) {
      const header = request.headers.get("authorization");
      state.agentTokens.push(header);
      const person = header?.match(/^Bearer fabric:(.+)$/)?.[1];
      if (!person) return new Response(null, { status: 401 });
      return agent.fetch(request, { authInfo: { token: person, clientId: CLIENT, scopes: [] } });
    }
    throw new Error(`Llamada a una dirección inesperada: ${request.url}`);
  };
  return { state, fetch: fakeFetch };
}
