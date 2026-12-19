# ¿A qué región llamo primero?

**Contoso Retail · Pregunta 5 · Datos sintéticos de 2025**

> ¿Cómo evolucionó el porcentaje de margen de cada región mes a mes?

En la [maqueta interactiva](https://davidop.github.io/fabric-data-agents-interactive-charts/#/pregunta), elige la quinta pregunta. Sigue las líneas hasta noviembre y abre **Tabla**. Para comparar caídas necesitas también la fila de octubre.

## La cuenta que hace Fabric

El [modelo semántico](../../fabric-src/sm_ventas.SemanticModel/definition/tables/Ventas.tmdl) suma primero los importes de cada grupo y después calcula el porcentaje.

```dax
Margen = [Ingresos] - [Coste]
Margen % = DIVIDE([Margen], [Ingresos])
```

La misma medida se evalúa para cada mes y región. Así, una venta pequeña y una grande aportan al total en función de su importe. Promediar los porcentajes de cada ticket les daría el mismo peso.

| Región | Octubre | Noviembre | Diciembre |
|---|---:|---:|---:|
| Andalucía | 31,4 % | **17,7 %** | 31,4 % |
| Cataluña | 34,4 % | 20,2 % | 34,4 % |
| Madrid | 34,5 % | 23,4 % | 35,1 % |
| País Vasco | 36,1 % | 25,5 % | 36,7 % |

**Si importa el nivel**, Andalucía registra el mínimo de noviembre. **Si importa el cambio**, Cataluña pierde 14,2 puntos porcentuales desde octubre, frente a los 13,7 de Andalucía. Para investigar el efecto de una promoción harían falta datos que identificaran qué ventas participaron y con cuáles compararlas.

## Compruébalo sin conectarte al tenant

Desde la raíz del repositorio, con Python 3.12 y su biblioteca estándar, ejecuta este comando.

```bash
python3 scripts/data/check_margin.py
```

El [script](../../scripts/data/check_margin.py) calcula los márgenes a partir de ingresos y costes de [la presentación](../../slides/data.js). Localiza cada fila de la [respuesta preparada](../../src/mcp-server/fixtures/Q5.md) por mes y región y compara el cociente a cuatro decimales antes de mostrarlo como porcentaje. Si hay una discrepancia, termina con un error. No escribe archivos ni envía datos.

Ambos archivos proceden de las mismas ventas sintéticas. La comprobación permite detectar una divergencia entre ellos. Para contrastarlos también con el CSV, una vez instaladas las [dependencias del proyecto](../../requirements.txt), ejecuta las pruebas existentes.

```bash
python3 -m pytest -q tests/test_fixtures.py tests/test_slides.py
```

## De la pregunta al gráfico en Copilot

1. **Entrada.** El [servidor MCP](../../src/mcp-server/src/server.ts) registra la herramienta `ask_sales_chart`. El argumento `question` contiene la pregunta en lenguaje natural.
2. **Origen.** El [adaptador de ensayo](../../src/mcp-server/src/adapters/fixture.ts) lee el ejemplo guardado. El [adaptador de Fabric](../../src/mcp-server/src/adapters/fabric.ts) está diseñado para llamar al agente y recoger el texto de su respuesta. Esta segunda ruta sigue pendiente de prueba con el agente publicado.
3. **Formato.** Las [instrucciones del agente](../../fabric-src/da_ventas.DataAgent/Files/Config/draft/stage_config.json) solicitan una respuesta con un bloque JSON. El [validador](../../src/mcp-server/src/chart-spec.ts) comprueba el esquema y la coherencia de las columnas. Si recibe un porcentaje erróneo con formato válido, puede aceptarlo. De ahí la comparación con la medida.
4. **Vista.** El servidor devuelve el resultado estructurado y declara el recurso `ui://ventas/grafico.html`. El [widget](../../src/widget/src/Widget.tsx) dibuja las series en Copilot. La imagen nativa de Fabric permanece en Fabric. [Capacidades y fuentes](../CAPABILITIES.md).

## Comprobación con el agente publicado

El 18 de diciembre, la [prueba V03](../../specs/001-graficos-conversacionales/tasks.md#verificación-contra-un-tenant-real) confirmó que el endpoint MCP respondió a la primera pregunta en inglés. Para contrastar la pregunta 5 en el agente publicado, usa esta versión en inglés y conserva la pregunta en español para las respuestas preparadas.

> How did the margin percentage change month by month for each region in 2025?

La consulta anterior es una propuesta para el ensayo. La prueba V03 cubrió los ingresos mensuales.

| Comprobación | Evidencia que interesa |
|---|---|
| Origen | Confirmar el modo `fabric` y la ejecución de la consulta en el agente. Una captura del gráfico por sí sola resulta insuficiente. |
| Comparación | Misma cuenta, año, filtros y pregunta. Contrastar la medida del modelo, la respuesta del agente y las filas que recibe el widget. |
| Cobertura | Esperar 48 cruces solo con acceso a las cuatro regiones y al año completo. Con una sola región y doce meses, esperar 12. |
| Interacción | Cambiar de líneas a tabla y recuperar una serie oculta. Confirmar que las cifras se mantienen. |
| Permisos | Repetir con dos cuentas de lectura de regiones distintas. Revisar también las filas recibidas. Ocultar una línea solo cambia la vista. [Guía de seguridad](../SECURITY.md). |

Si falla una comprobación, identifica la etapa y vuelve a la versión ensayada del [guion de demo](RUNBOOK.md). Deja claro qué origen se está mostrando.
