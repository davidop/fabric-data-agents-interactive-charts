# Arquitectura

Qué piezas hay, qué se pasan unas a otras y dónde se puede sustituir cada una. El recorrido de una pregunta y las decisiones, con su motivo, están en el [plan técnico](../../specs/001-graficos-conversacionales/plan.md).

```mermaid
flowchart LR
    P([Persona]) --> C[Microsoft 365 Copilot<br/>agente declarativo]
    C -->|pregunta| S[Servidor MCP<br/>ask_sales_chart]
    S -->|texto + ChartSpec + widget| C
    S -->|pregunta, en nombre de la persona| D[Data Agent<br/>da_ventas]
    S -.->|en local| X[(Respuestas<br/>preparadas)]
    subgraph Fabric
        D -->|DAX| M[Modelo semántico<br/>sm_ventas]
        M --> L[(Lakehouse<br/>lh_ventas)]
        N[Notebook] --> L
    end
    CSV[(sales.csv)] --> N
    CSV -.-> X
```

## Contratos entre piezas

| De → a | Qué viaja | Dónde se define | Si no se cumple |
|---|---|---|---|
| Copilot → servidor | Solo la pregunta | [`server.ts`](../../src/mcp-server/src/server.ts) | Se rechaza la llamada |
| Servidor → Data Agent | La pregunta y el token de la persona para Fabric | [`fabric.ts`](../../src/mcp-server/src/adapters/fabric.ts) | No se pregunta |
| Data Agent → servidor | Texto y un bloque JSON | Instrucciones en [`stage_config.json`](../../fabric-src/da_ventas.DataAgent/Files/Config/draft/stage_config.json) | Se devuelve el texto, sin gráfico |
| Servidor → widget | `ChartSpec`, versión 1.0 | [`chart-spec.schema.json`](../../src/mcp-server/schema/chart-spec.schema.json) | No ocurre: el servidor ya lo ha validado |
| Especificación → despliegue | Entornos, ítems y preguntas | [`solution.yml`](../../specs/001-graficos-conversacionales/solution.yml) | La puerta falla |

## Qué cambia entre el ensayo y la realidad

| Pieza | En local | En un tenant |
|---|---|---|
| Chat | [Host de pruebas](../../src/widget/test/host.ts) | Microsoft 365 Copilot con el [agente declarativo](../../src/m365-agent/) |
| Respuestas | Adaptador `fixture` | Adaptador `fabric` |
| Autenticación | Ninguna, con datos sintéticos | Microsoft Entra, obligatoria |
| Servidor MCP, contrato y widget | Los mismos | Los mismos |

Por defecto, el servidor solo escucha en el equipo donde se ejecuta. Para que Copilot llegue hasta él hace falta un túnel, un Codespace con el puerto público o alojarlo en [Azure Container Apps](../../infra/container-app/main.tf). Con un Codespace se ha probado también la combinación intermedia: Copilot con el adaptador `fixture` y sin autenticación. El despliegue en Azure está preparado para esa misma combinación, pero todavía no se ha hecho.

## Más detalle

[Seguridad](../SECURITY.md) · [Capacidades de cada plataforma](../CAPABILITIES.md) · [Librería de gráficos](../adr/0001-libreria-de-graficos.md)
