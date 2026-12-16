import { existsSync, readFileSync } from "node:fs";

import { adapterFor } from "./adapters/index.ts";
import { listen } from "./http.ts";

const agent = adapterFor(process.env.DATA_AGENT_ADAPTER);
const port = Number(process.env.PORT ?? 3000);

const widget = new URL("../../widget/dist/widget.html", import.meta.url);
if (!existsSync(widget)) throw new Error("Falta el widget. Ejecuta antes `npm ci` y `npm run build` en src/widget.");

await listen(agent, { port, widget: readFileSync(widget, "utf8") });
console.log(`Servidor MCP en http://127.0.0.1:${port}/mcp · ${agent.simulated ? "datos simulados" : "Data Agent de Fabric"}`);
