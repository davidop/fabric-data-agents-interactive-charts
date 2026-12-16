import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";

import { entraAccess } from "../entra.ts";
import type { DataAgent } from "./index.ts";

const SETTINGS = ["ENTRA_TENANT_ID", "ENTRA_CLIENT_ID", "ENTRA_CLIENT_SECRET", "DATA_AGENT_MCP_URL", "PUBLIC_URL"] as const;
const TIMEOUT = 120_000;

/** Pregunta al Data Agent publicado, siempre con la identidad de quien pregunta. */
export function fabric(env: NodeJS.ProcessEnv, fetch: typeof globalThis.fetch): DataAgent {
  const missing = SETTINGS.filter((name) => !env[name]);
  if (missing.length > 0) throw new Error(`El adaptador fabric no arranca sin autenticación. Faltan estas variables: ${missing.join(", ")}.`);

  // Los tokens de Fabric solo pueden ir a Fabric.
  const agentUrl = httpsUrl(env, "DATA_AGENT_MCP_URL");
  if (!agentUrl.hostname.endsWith(".fabric.microsoft.com")) throw new Error("DATA_AGENT_MCP_URL debe ser una dirección de fabric.microsoft.com.");

  const app = { tenantId: env.ENTRA_TENANT_ID!, clientId: env.ENTRA_CLIENT_ID!, clientSecret: env.ENTRA_CLIENT_SECRET! };
  return {
    simulated: false,
    access: entraAccess(app, new URL("/mcp", httpsUrl(env, "PUBLIC_URL")), fetch),
    async ask(question, agentToken) {
      if (!agentToken) throw new Error("Falta la identidad de la persona que pregunta.");
      const client = new Client({ name: "graficos-conversacionales", version: "0.1.0" });
      try {
        await client.connect(new StreamableHTTPClientTransport(agentUrl, { fetch, authProvider: { token: async () => agentToken } }));
        // El Data Agent publica una sola herramienta, y su nombre y su argumento dependen del agente.
        const { tools: [tool] } = await client.listTools();
        const [argument] = Object.keys(tool?.inputSchema.properties ?? {});
        if (!tool || !argument) throw new Error("El Data Agent no publica ninguna herramienta que reciba una pregunta.");

        const result = await client.callTool({ name: tool.name, arguments: { [argument]: question } }, { timeout: TIMEOUT });
        const text = result.content.flatMap((block) => (block.type === "text" ? [block.text] : [])).join("\n");
        if (result.isError) throw new Error(`El Data Agent ha devuelto un error: ${text}`);
        return text;
      } finally {
        await client.close();
      }
    },
  };
}

function httpsUrl(env: NodeJS.ProcessEnv, name: string): URL {
  const url = URL.parse(env[name]!);
  if (url?.protocol !== "https:") throw new Error(`${name} debe ser una dirección https.`);
  return url;
}
