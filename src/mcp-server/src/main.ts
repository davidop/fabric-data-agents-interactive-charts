import { adapterFor } from "./adapters/index.ts";
import { listen } from "./http.ts";

const agent = adapterFor(process.env.DATA_AGENT_ADAPTER);
const port = Number(process.env.PORT ?? 3000);

await listen(agent, { port });
console.log(`Servidor MCP en http://127.0.0.1:${port}/mcp · ${agent.simulated ? "datos simulados" : "Data Agent de Fabric"}`);
