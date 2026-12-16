import { formatValue, type DataTable } from "@microsoft/fabric-visuals-core";

import type { ChartSpec } from "../../mcp-server/schema/chart-spec.ts";

export type ChartType = ChartSpec["type"];
export type Theme = "light" | "dark";

export const TYPE_NAMES: Record<ChartType, string> = { line: "Líneas", column: "Columnas", stackedColumn: "Apiladas", pie: "Circular" };

/** Cinco tonos distinguibles con daltonismo, ajustados a cada fondo. El color nunca es la única pista: hay leyenda y tabla. */
export const COLORS: Record<Theme, string[]> = {
  light: ["#1b8a5f", "#3a76c4", "#c98500", "#7d55b5", "#d91c24"],
  dark: ["#2aa775", "#4a86d4", "#c98500", "#9a75d1", "#e5484d"],
};

const TEMPORAL = ["Mes", "Trimestre", "Año", "Fecha"];
const MAX_PIE_SLICES = 6;
const isPercent = (measure: string) => measure === "Margen %";

const unique = (chart: ChartSpec, column: string) => [...new Set(chart.rows.map((row) => String(row[column])))];
export const seriesOf = (chart: ChartSpec) => (chart.series ? unique(chart, chart.series) : []);

/** El tipo que eligió el agente y los que dibujan los mismos datos sin engañar. */
export function compatibleTypes({ type, x, y, series, rows }: ChartSpec): ChartType[] {
  const temporal = TEMPORAL.includes(x);
  // Los porcentajes y los negativos no son partes de un total.
  const additive = !isPercent(y) && rows.every((row) => Number(row[y]) >= 0);
  const options: ChartType[] = [type];
  if (temporal) options.push("line");
  if (!temporal || !series) options.push("column");
  if (series && additive) options.push("stackedColumn");
  if (!temporal && !series && additive && rows.length <= MAX_PIE_SLICES) options.push("pie");
  return [...new Set(options)];
}

export const measureFormat = (measure: string) => (isPercent(measure) ? "0.0 %" : "#,##0 €");
const formatMeasure = (measure: string, value: string | number) => String(formatValue(value, measureFormat(measure), { locale: "es-ES" }));

const MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
const label = (column: string, value: string) =>
  column === "Mes" ? `${MONTHS[Number(value.slice(5)) - 1]} ${value.slice(0, 4)}` : value;

/** Datos y especificación Vega-Lite para la librería de Fabric. Solo cambia las etiquetas, nunca las cifras. */
export function toVisual(chart: ChartSpec, type: ChartType, hidden: ReadonlySet<string>, theme: Theme) {
  const { x, y, series } = chart;
  const keys = unique(chart, x);
  // Con un solo año, repetirlo en cada mes solo quita sitio.
  const year = x === "Mes" && new Set(keys.map((key) => key.slice(0, 4))).size === 1 ? keys[0]!.slice(0, 4) : null;
  const short = (key: string) => (year ? label(x, key).slice(0, 3) : label(x, key));
  const categories = keys.map(short);
  const rows = chart.rows.filter((row) => !series || !hidden.has(String(row[series])));
  const data: DataTable = {
    columns: [{ name: x }, ...(series ? [{ name: series }] : []), { name: y, format: measureFormat(y) }],
    rows: rows.map((row) => [short(String(row[x])), ...(series ? [row[series]!] : []), row[y]!]),
  };

  const palette = COLORS[theme];
  const colorBy = (field: string, domain: string[]) =>
    ({ field, type: "nominal", sort: domain, legend: null, scale: { domain, range: domain.map((_, i) => palette[i % palette.length]!) } });
  const names = seriesOf(chart);
  const color = type === "pie" ? colorBy(x, categories) : series ? colorBy(series, names) : { value: palette[0] };
  const value = { field: y, type: "quantitative" };
  const category = { field: x, type: "ordinal", sort: categories, title: year, axis: { labelAngle: 0, description: `Eje horizontal: ${x}` } };

  const spec: { mark: object; encoding: Record<string, any> } = type === "pie"
    ? { mark: { type: "arc" }, encoding: { theta: value, color } }
    : {
        mark: type === "line" ? { type: "line", point: true } : { type: "bar" },
        encoding: { x: category, y: { ...value, axis: { description: `Eje vertical: ${y}` }, scale: { zero: type !== "line" || !isPercent(y) } }, color, ...(type === "column" && series ? { xOffset: { field: series, sort: names } } : {}) },
      };
  return { data, spec: { description: `${TYPE_NAMES[type]}: ${chart.title}`, ...spec } };
}

/** Una fila por categoría y una columna por serie. Un hueco es un dato que no existe, no un cero. */
export function toTable(chart: ChartSpec): { head: string[]; rows: string[][] } {
  const { x, y, series, rows } = chart;
  const cell = (row?: ChartSpec["rows"][number]) => (row ? formatMeasure(y, row[y]!) : "–");
  if (!series) return { head: [x, y], rows: rows.map((row) => [label(x, String(row[x])), cell(row)]) };
  const names = seriesOf(chart);
  return {
    head: [x, ...names],
    rows: unique(chart, x).map((key) => [label(x, key), ...names.map((name) => cell(rows.find((row) => row[x] === key && row[series] === name)))]),
  };
}
