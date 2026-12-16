import { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

import type { DataAgent } from "./adapters/index.ts";
import { readAnswer } from "./chart-spec.ts";

const DESCRIPTION = `Responde preguntas sobre las ventas de Contoso Retail en 2025 y devuelve los datos de un gráfico.
Úsala cuando la persona pregunte por ingresos, coste, margen o porcentaje de margen, por mes, región o producto.
No la uses para previsiones, clientes, empleados ni inventario.
Pasa la pregunta con las palabras de la persona. No incluyas cifras que no haya escrito.`;

export function createServer(agent: DataAgent): McpServer {
  const server = new McpServer({ name: "graficos-conversacionales", version: "0.1.0" });

  server.registerTool(
    "ask_sales_chart",
    {
      title: "Preguntar por las ventas",
      description: DESCRIPTION,
      inputSchema: z.object({
        question: z.string().trim().min(1).max(1000).describe("La pregunta, tal como la ha escrito la persona"),
      }),
      annotations: { readOnlyHint: true },
    },
    async ({ question }) => {
      let reply: string;
      try {
        reply = await agent.ask(question);
      } catch (error) {
        console.error("El Data Agent no ha respondido:", error);
        return { isError: true, content: [{ type: "text", text: "No se ha podido consultar el Data Agent. Inténtalo de nuevo más tarde." }] };
      }
      const answer = readAnswer(reply, agent);
      const parts = [answer.text, agent.simulated && "Datos simulados.", answer.reason && `Sin gráfico: ${answer.reason}`];
      return {
        content: [{ type: "text", text: parts.filter(Boolean).join("\n\n") }],
        structuredContent: { ...answer },
      };
    },
  );
  return server;
}
