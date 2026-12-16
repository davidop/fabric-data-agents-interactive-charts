/** Empaqueta el widget en un único HTML, sin archivos ni dominios externos. */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

import { build } from "esbuild";

const at = (path: string) => new URL(path, import.meta.url);

const { outputFiles } = await build({
  entryPoints: ["src/main.tsx"],
  absWorkingDir: import.meta.dirname,
  bundle: true,
  minify: true,
  write: false,
  format: "esm",
  target: "es2022",
  jsx: "automatic",
  legalComments: "none",
  define: { "process.env.NODE_ENV": '"production"' },
});
// Dentro de un <script>, "</script" cerraría la etiqueta antes de tiempo.
const script = outputFiles[0]!.text.replaceAll("</script", "<\\/script");
const html = readFileSync(at("src/widget.html"), "utf8").replace("/* widget */", () => script);

mkdirSync(at("dist/"), { recursive: true });
writeFileSync(at("dist/widget.html"), html);
console.log(`dist/widget.html · ${(html.length / 1e6).toFixed(1)} MB`);
