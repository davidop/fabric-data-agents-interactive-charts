import { App } from "@modelcontextprotocol/ext-apps";
import type { CallToolResult } from "@modelcontextprotocol/client";
import { injectDesignTokens, overrideFormattingLocale, setStrings } from "@microsoft/fabric-visuals-core";
import { strings } from "@microsoft/fabric-visuals-core/localization/locales/es";
import { createRoot } from "react-dom/client";

import { Widget } from "./Widget.tsx";

setStrings("es", strings);
overrideFormattingLocale("es-ES");
injectDesignTokens();

const app = new App({ name: "grafico-de-ventas", version: "0.1.0" });
const root = createRoot(document.getElementById("root")!);
const systemDark = matchMedia("(prefers-color-scheme: dark)");
let result: CallToolResult | null = null;

function render() {
  const theme = app.getHostContext()?.theme ?? (systemDark.matches ? "dark" : "light");
  document.documentElement.dataset.theme = theme;
  root.render(<Widget result={result} theme={theme} />);
}

// El resultado puede llegar nada más conectar: los avisos se registran antes.
app.ontoolresult = (params) => {
  result = params;
  render();
};
app.onhostcontextchanged = render;

render();
await app.connect();
render();
