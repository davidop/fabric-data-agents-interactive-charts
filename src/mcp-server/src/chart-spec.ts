import { Ajv } from "@modelcontextprotocol/server/validators/ajv";

import schema from "../schema/chart-spec.schema.json" with { type: "json" };
import type { Answer, ChartSpec } from "../schema/chart-spec.ts";

const AGENT = "da_ventas";
const MAX_PIE_SLICES = 6;
const DATE_FORMATS: Record<string, [RegExp, string]> = {
  Mes: [/^\d{4}-(0[1-9]|1[0-2])$/, "AAAA-MM"],
  Trimestre: [/^\d{4}-T[1-4]$/, "AAAA-Tn"],
  Fecha: [/^\d{4}-\d{2}-\d{2}$/, "AAAA-MM-DD"],
};
const matchesSchema = new Ajv().compile<ChartSpec>(schema);
/** El Data Agent nombra cada columna como en DAX, con su tabla delante: `Región Región`, `Fecha Mes`. */
const TABLE_PREFIX = /^(?:Fecha|Producto|Región|Ventas) (?=\S)/;

/** Separa el texto del agente de su bloque de datos y valida los datos. Nunca los corrige ni los completa. */
export function readAnswer(answer: string, { simulated }: { simulated: boolean }): Answer {
  const [prose = "", ...blocks] = answer.split("```json");
  const text = prose.trim();
  const reject = (reason: string): Answer => ({ text, chart: null, reason });

  if (blocks.length === 0) return reject("La respuesta no incluye datos para dibujar.");
  if (blocks.length > 1) return reject("La respuesta incluye más de un bloque de datos.");
  const end = blocks[0]!.indexOf("```");
  if (end < 0) return reject("El bloque de datos está incompleto.");

  let data: unknown;
  try {
    data = JSON.parse(blocks[0]!.slice(0, end));
  } catch {
    return reject("El bloque de datos no es un JSON válido.");
  }

  const chart = { ...withModelNames(data), source: { agent: AGENT, simulated } };
  if (!matchesSchema(chart)) {
    const where = matchesSchema.errors?.[0]?.instancePath || "faltan o sobran campos";
    return reject(`Los datos no cumplen el contrato del gráfico (${where}).`);
  }
  const problem = findProblem(chart);
  if (problem) return reject(problem);

  // Los formatos de fecha del modelo se ordenan igual como texto que como fecha.
  if (chart.type === "line") chart.rows.sort((a, b) => (a[chart.x]! < b[chart.x]! ? -1 : a[chart.x]! > b[chart.x]! ? 1 : 0));
  return { text: text || chart.title, chart, reason: null };
}

/** Quita el nombre de la tabla de las columnas. Solo cambia nombres: las cifras y las filas quedan igual. */
function withModelNames(data: unknown): object {
  if (typeof data !== "object" || data === null) return {};
  const block = data as Record<string, unknown>;
  const columns = [block.x, block.series].filter((name): name is string => typeof name === "string" && TABLE_PREFIX.test(name));
  if (columns.length === 0) return block;
  const rename = (name: string) => (columns.includes(name) ? name.replace(TABLE_PREFIX, "") : name);
  const rows = Array.isArray(block.rows)
    ? block.rows.map((row) => (typeof row === "object" && row !== null
      ? Object.fromEntries(Object.entries(row).map(([name, value]) => [rename(name), value]))
      : row))
    : block.rows;
  return { ...block, x: rename(String(block.x)), series: typeof block.series === "string" ? rename(block.series) : block.series, rows };
}

/** Lo que un JSON Schema no puede comprobar: que columnas, filas y tipo de gráfico encajen entre sí. */
function findProblem({ type, x, y, series, rows }: ChartSpec): string | null {
  if (series === x) return "La serie y el eje usan la misma columna.";
  if (type === "stackedColumn" && !series) return "Un gráfico de columnas apiladas necesita una serie.";
  if (type === "pie" && series) return "Un gráfico circular no admite series.";
  if (type === "pie" && rows.length > MAX_PIE_SLICES) return `Un gráfico circular admite ${MAX_PIE_SLICES} partes como máximo.`;

  const dimensions = series ? [x, series] : [x];
  const columns = [...dimensions, y].sort().join();
  const seen = new Set<string>();
  for (const row of rows) {
    if (Object.keys(row).sort().join() !== columns) return "Las filas no tienen las columnas que indica el gráfico.";
    for (const name of dimensions) {
      const value = row[name];
      if (typeof value !== "string" || value === "") return `La columna ${name} debe ser un texto.`;
      const format = DATE_FORMATS[name];
      if (format && !format[0].test(value)) return `La columna ${name} debe tener el formato ${format[1]}.`;
    }
    const value = row[y];
    if (typeof value !== "number") return `La columna ${y} debe ser un número.`;
    if (y === "Margen %" && value > 1) return "El porcentaje de margen debe ir como fracción.";
    if (type === "pie" && value < 0) return "Un gráfico circular no admite valores negativos.";

    const key = JSON.stringify(dimensions.map((name) => row[name]));
    if (seen.has(key)) return "Hay filas repetidas para la misma combinación.";
    seen.add(key);
  }
  return null;
}
