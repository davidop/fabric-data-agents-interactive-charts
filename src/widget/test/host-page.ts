/** Lo mínimo que hace un host de MCP Apps: dibuja el widget en un iframe aislado y le pasa el resultado. */
import type { CallToolResult } from "@modelcontextprotocol/client";
import { AppBridge, PostMessageTransport } from "@modelcontextprotocol/ext-apps/app-bridge";

const query = new URLSearchParams(location.search);
const id = query.get("q") ?? "Q1";
const theme = query.get("theme") === "dark" ? "dark" : "light";
const state = query.get("state");
document.documentElement.dataset.theme = theme;

const [questions, asked] = document.querySelectorAll("select");
for (const item of await (await fetch("/questions")).json()) questions!.add(new Option(item.question, item.id, false, item.id === id));
asked!.value = theme;
const question = questions!.selectedOptions[0]!.text;

const frame = document.querySelector("iframe")!;
const bridge = new AppBridge(null, { name: "host-de-pruebas", version: "1.0.0" }, {}, { hostContext: { theme, locale: "es-ES", displayMode: "inline" } });
bridge.onsizechange = ({ height }) => { if (height) frame.style.height = `${height + 2}px`; };
bridge.oninitialized = async () => {
  await bridge.sendToolInput({ arguments: { question } });
  if (state === "loading") return;
  const result: CallToolResult = state === "error"
    ? { isError: true, content: [{ type: "text", text: "No se ha podido consultar el Data Agent." }] }
    : await (await fetch(`/ask?${new URLSearchParams({ question })}`)).json();
  document.getElementById("answer")!.textContent = result.content.map((part) => (part.type === "text" ? part.text : "")).join("\n");
  await bridge.sendToolResult(result);
};
await bridge.connect(new PostMessageTransport(frame.contentWindow!, frame.contentWindow!));
frame.src = "/widget";
