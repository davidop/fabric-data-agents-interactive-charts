/** Tipos de chart-spec.schema.json. No importa nada, para que el widget también pueda usarlos. */
export interface ChartSpec {
  version: string;
  type: "line" | "column" | "stackedColumn" | "pie";
  title: string;
  x: string;
  y: string;
  series: string | null;
  rows: Record<string, string | number>[];
  truncated: boolean;
  source: { agent: string; simulated: boolean };
}

/** Siempre hay texto. Si no hay gráfico, hay un motivo (RF-07). */
export interface Answer {
  text: string;
  chart: ChartSpec | null;
  reason: string | null;
}
