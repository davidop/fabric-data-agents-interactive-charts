import { existsSync, readFileSync } from "node:fs";

import { adapterFor } from "./adapters/index.ts";
import { listen } from "./http.ts";
import { network } from "./network.ts";

const agent = adapterFor(process.env.DATA_AGENT_ADAPTER);
const { port, host, publicUrl } = network(process.env);

const widget = new URL("../../widget/dist/widget.html", import.meta.url);
if (!existsSync(widget)) throw new Error("Falta el widget. Ejecuta antes `npm ci` y `npm run build` en src/widget.");

await listen(agent, { port, host, publicUrl, widget: readFileSync(widget, "utf8") });
console.log(`Servidor MCP en ${publicUrl?.origin ?? `http://${host}:${port}`}/mcp · ${agent.simulated ? "datos simulados" : "Data Agent de Fabric"}`);
