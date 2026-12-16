import { readFileSync } from "node:fs";
import { parse } from "yaml";

const ROOT = new URL("../../../", import.meta.url);
const read = (path: string) => readFileSync(new URL(path, ROOT), "utf8");

export interface DemoQuestion {
  id: string;
  question: string;
  chart: string | null;
  measure: string;
  dimensions: string[];
  rows: number;
}

/** La especificación que leen las máquinas. */
export const solution = parse(read("specs/001-graficos-conversacionales/solution.yml")) as {
  dataset: { path: string; unit_costs: Record<string, number> };
  mcp: { tool: string; default_adapter: string };
  chart_spec: { version: string; types: string[]; max_rows: number };
  demo_questions: DemoQuestion[];
};

/** Las ventas del CSV, sin pasar por ningún otro script del repositorio. */
export const sales = read(solution.dataset.path).trim().split(/\r?\n/).slice(1).map((line) => {
  const [, date, region, product, quantity, price] = line.split(",") as [string, string, string, string, string, string];
  return {
    Mes: date.slice(0, 7),
    Región: region,
    Producto: product,
    income: Number(quantity) * Number(price),
    cost: Number(quantity) * solution.dataset.unit_costs[product]!,
  };
});
