import type { CallToolResult } from "@modelcontextprotocol/client";
import { EmbeddableVegaVisual, type VegaLiteConfig, type VisualizationSpec } from "@microsoft/fabric-visuals/embeddable";
import { darkThemeColors, lightThemeColors } from "@microsoft/fabric-visuals-core";
import { useMemo, useState } from "react";

import type { Answer, ChartSpec } from "../../mcp-server/schema/chart-spec.ts";
import { COLORS, compatibleTypes, seriesOf, toTable, toVisual, TYPE_NAMES, type ChartType, type Theme } from "./chart.ts";

/** `result` llega del host cuando termina la herramienta. Hasta entonces, se está consultando. */
export function Widget({ result, theme }: { result: CallToolResult | null; theme: Theme }) {
  if (!result) return <p role="status">Consultando las ventas…</p>;

  const answer = result.structuredContent as Answer | undefined;
  if (result.isError || !answer) {
    return <div role="alert"><h1>No se ha podido obtener el gráfico</h1><p>Vuelve a hacer la pregunta en el chat.</p></div>;
  }
  if (!answer.chart) return <><h1>Sin gráfico</h1><p>{answer.reason}</p></>;
  return <Chart chart={answer.chart} theme={theme} />;
}

function Chart({ chart, theme }: { chart: ChartSpec; theme: Theme }) {
  const types = compatibleTypes(chart);
  const series = seriesOf(chart);
  const [view, setView] = useState<ChartType | "table">(chart.type);
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set());

  const toggle = (name: string) => {
    const next = new Set(hidden);
    // Siempre queda una serie visible: un gráfico vacío parecería un error.
    if (!next.delete(name) && next.size < series.length - 1) next.add(name);
    setHidden(next);
  };

  return (
    <>
      <header>
        <h1>{chart.title}</h1>
        {chart.source.simulated && <span className="simulated">Datos simulados</span>}
        <div className="views" role="group" aria-label="Ver como">
          {[...types, "table" as const].map((option) => (
            <button key={option} type="button" aria-pressed={view === option} onClick={() => setView(option)}>
              {option === "table" ? "Tabla" : TYPE_NAMES[option]}
            </button>
          ))}
        </div>
      </header>
      {view === "table" ? <Table chart={chart} /> : <Plot chart={chart} type={view} hidden={hidden} theme={theme} />}
      {view !== "table" && series.length > 1 && (
        <div className="legend" role="group" aria-label={`Mostrar u ocultar por ${chart.series}`}>
          {series.map((name, i) => (
            <button key={name} type="button" aria-pressed={!hidden.has(name)} onClick={() => toggle(name)}>
              <i style={{ background: COLORS[theme][i % COLORS[theme].length] }} />{name}
            </button>
          ))}
        </div>
      )}
      {chart.truncated && <p className="note">Datos recortados: se muestran {chart.rows.length} filas.</p>}
    </>
  );
}

const CAPABILITIES = { disableSelfHighlight: true };
const CONFIG: VegaLiteConfig = { locale: { number: { decimal: ",", thousands: ".", grouping: [3], currency: ["", " €"] } } };

function Plot({ chart, type, hidden, theme }: { chart: ChartSpec; type: ChartType; hidden: ReadonlySet<string>; theme: Theme }) {
  const { data, spec } = useMemo(() => toVisual(chart, type, hidden, theme), [chart, type, hidden, theme]);
  return (
    <div className="chart" role="group" aria-label={`${chart.title}. Pulsa Intro para recorrer los datos y Escape para salir.`}>
      <EmbeddableVegaVisual
        chromeless
        data={data}
        spec={spec as VisualizationSpec}
        theme={theme === "dark" ? darkThemeColors : lightThemeColors}
        capabilities={CAPABILITIES}
        configVegaLite={CONFIG}
        style={{ height: 320 }}
      />
    </div>
  );
}

function Table({ chart }: { chart: ChartSpec }) {
  const { head, rows } = toTable(chart);
  return (
    <div className="table" tabIndex={0} role="region" aria-label={`Tabla: ${chart.title}`}>
      <table>
        <thead><tr>{head.map((name) => <th key={name} scope="col">{name}</th>)}</tr></thead>
        <tbody>
          {rows.map(([name, ...values]) => (
            <tr key={name}><th scope="row">{name}</th>{values.map((value, i) => <td key={head[i + 1]}>{value}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
