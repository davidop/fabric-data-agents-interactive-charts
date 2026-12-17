# Guion de la demo

**De los datos a la acción: gráficos interactivos con Microsoft Fabric Data Agents y Copilot**
Fabric Christmas Presents 2026 · David Oliva y Érika Cepeda

Para grabarla en vídeo, usad el [guion de grabación](GRABACION.md).

La demo tiene tres versiones con las mismas preguntas. Elegid una antes de empezar:

| | Dónde se pregunta | De dónde salen las respuestas | Estado |
|---|---|---|---|
| **A. Local** | Host de pruebas, en el navegador | Preparadas a partir del CSV, con la etiqueta "Datos simulados" | ✅ Probada |
| **B. Real** | Microsoft 365 Copilot | Data Agent de Fabric | ⏳ Sin probar. No la uséis en directo hasta completar [V01 a V05](../../specs/001-graficos-conversacionales/tasks.md#verificación-contra-un-tenant-real) |
| **C. Copilot simulado** | Microsoft 365 Copilot | Las mismas que en la A | ⏳ [Probada con las seis preguntas](../../specs/001-graficos-conversacionales/tasks.md#registro-de-v09). Falta ensayarla con el guion y el equipo de la sesión |

Con la versión A, decidlo al empezar: "Esto es el servidor y el gráfico de verdad, con respuestas preparadas. No es Copilot".

Con la C: "Esto sí es Copilot, con nuestro servidor y nuestro gráfico. Las respuestas están preparadas: todavía no consulta Fabric".

En la A y en la C solo hay respuesta para las seis preguntas del guion. **No pulséis los botones que sugiere Copilot al final de cada respuesta**, como "consulta las ventas totales de 2025": el servidor contestará que no tiene esa respuesta preparada.

## Antes de la sesión

El día antes:

- [ ] Repasar las fuentes de la [matriz de capacidades](../CAPABILITIES.md) (V08) y actualizar la diapositiva "Qué está comprobado".
- [ ] Decidir la versión, A, B o C, y ensayarla entera en el equipo de la sesión.
- [ ] `npm ci` en `src/mcp-server` y en `src/widget`. Necesita red.

Una hora antes:

- [ ] `npm run host --prefix src/widget`. Tarda unos 11 segundos. Dejarlo abierto en <http://127.0.0.1:3001>.
- [ ] Hacer las seis preguntas una vez.
- [ ] Abrir la presentación en local, que funciona sin red: `python -m http.server 8000 --directory slides`.
- [ ] Abrir en VS Code `solution.yml`, `chart-spec.schema.json` y `Q5.md`.
- [ ] Zoom del navegador al 150 % y notificaciones desactivadas.

Solo para la versión B:

- [ ] Capacidad de Fabric activa y Data Agent publicado.
- [ ] Servidor en modo `fabric`, túnel abierto y agente cargado en Copilot. Los pasos están en el [README](../../README.md#llévalo-a-microsoft-365-copilot).
- [ ] Haber iniciado sesión y dado el consentimiento con la cuenta de la demo.

Solo para la versión C:

- [ ] Servidor simulado con una dirección https pública y agente cargado sin autenticación. Los pasos están en el [README](../../README.md#míralo-en-microsoft-365-copilot-con-datos-simulados). Para la sesión, mejor [alojarlo en Azure](../../README.md#aloja-el-servidor-simulado-en-azure-para-la-sesión) y hacer ahí el ensayo del día antes (V09). Un Codespace se para solo si no se usa.
- [ ] Haber pulsado **Permitir** en Copilot y hecho las seis preguntas con la cuenta de la demo.
- [ ] Tener una grabación por si el servidor no responde.

## Guion, 12 minutos

Los tiempos son una propuesta: ajustadlos en el ensayo. En la versión A cada respuesta es inmediata. En la C, el primer gráfico tardó más de 20 segundos en la prueba: contad algo mientras carga. En la B no se ha medido.

### 1. El caso · 1 min

**Enseñar:** la diapositiva "El caso: las ventas de Contoso Retail en 2025".

> "Las ventas ya están en Fabric. El problema es que para ver una tendencia hay que abrir un informe, y no hay un informe para cada pregunta."

### 2. La primera pregunta · 2 min

**Preguntar:** ¿Cómo evolucionaron los ingresos mes a mes en 2025?

![Líneas con los ingresos de cada mes](pregunta-1.png)

- **Hacer:** pasar el ratón por diciembre y cambiar a Tabla.
- **Decir:** "De 44.238 € en enero a 95.485 € en diciembre. Y no es una imagen: puedo ver cada valor."

### 3. Comparar y desglosar · 3 min

**Preguntar:** Compara los ingresos de 2025 por región.

![Columnas con los ingresos de cada región](pregunta-2.png)

**Preguntar:** Desglosa los ingresos de cada región por producto.

![Columnas apiladas por región y producto](pregunta-3.png)

- **Hacer:** ocultar Portátil en la leyenda.
- **Decir:** "Madrid va primera, y más de la mitad de lo que vende son portátiles."

**Preguntar, si hay tiempo:** ¿Qué peso tiene cada producto en los ingresos?

![Circular con el peso de cada producto](pregunta-4.png)

### 4. La pregunta que lleva a una decisión · 3 min

**Preguntar:** ¿Cómo evolucionó el porcentaje de margen de cada región mes a mes?

![Líneas con el porcentaje de margen de cada región. En noviembre baja en las cuatro](pregunta-5.png)

- **Decir:** "En noviembre subieron los ingresos. Mirad qué pasó con el margen: baja en las cuatro regiones, y en Andalucía llega al 17,7 %."
- **Preguntar al público:** "¿Repetiríais la campaña?"

### 5. La pregunta sin respuesta · 1 min

**Preguntar:** ¿Qué ventas tendremos en 2027?

- **Qué se ve:** un texto, el motivo y ningún gráfico.
- **Decir:** "No hay previsiones en el modelo, así que no dibuja nada. Esto también es una función."
- **En la versión C:** si alguien pide una estimación, Copilot debería negarse, como hizo en la prueba. Si llama "reales" a las ventas de 2025, aclarad que son sintéticas.

### 6. Cómo está hecho · 2 min

**Enseñar,** en este orden:

1. `src/mcp-server/fixtures/Q5.md`: el texto y los datos que devuelve el agente.
2. `src/mcp-server/schema/chart-spec.schema.json`: lo que el servidor acepta.
3. `python scripts/sdd/validate_spec.py`: menos de un segundo, todo en `[OK]`.

> "Copilot pasa la pregunta, nunca las cifras. Si tuviera que copiarlas, podría cambiar una sin que nadie lo notara."

## Plan B

| Si falla… | Haced esto |
|---|---|
| Copilot, el túnel, el Codespace, Azure o Fabric | Pasad a la versión A y decidlo: "Seguimos en local, con datos simulados" |
| El host de pruebas | Usad la diapositiva ["Pregunta, filtra y compara"](https://davidop.github.io/fabric-data-agents-interactive-charts/#/pregunta), que responde a las seis preguntas |
| La red | Las dos opciones anteriores funcionan sin ella, con la presentación abierta en local |
| El navegador | Usad las capturas de este documento |

No dediquéis más de un minuto a arreglar nada en directo.

## Preguntas probables

| Pregunta | Respuesta corta |
|---|---|
| ¿Funciona en Teams? | Con este agente está por confirmar. Hay otras vías: [matriz de capacidades](../CAPABILITIES.md) |
| ¿Por qué no usar el gráfico del Data Agent? | Porque solo se ve dentro de Fabric |
| ¿Y Fabric IQ? | Responde en Copilot sobre modelos de Power BI sin programar un servidor. Si basta con eso, es lo primero que hay que probar. Esta demo es para decidir cómo es el gráfico y comprobar los datos: [matriz de capacidades](../CAPABILITIES.md#fabric-iq-la-alternativa-sin-servidor-propio) |
| ¿Y Copilot Studio? | Muestra MCP Apps en Microsoft Copilot, pero no en Teams ni en el chat web |
| ¿Cada persona ve solo sus datos? | El servidor pregunta con su identidad, pero el filtro lo pone Fabric y hay que configurarlo: [seguridad](../SECURITY.md) |
| ¿Puede inventarse un gráfico? | Si los datos no cumplen el contrato, no lo dibuja. Una cifra errónea con el formato correcto sí pasaría, por eso importan el modelo semántico y las preguntas con respuesta conocida |
| ¿Cuánto cuesta? | Hace falta una capacidad de Fabric F2 o superior, de pago, y licencia de Copilot |

## Al terminar

- [ ] Cerrar el túnel y el servidor con `Ctrl + C`, o parar el Codespace.
- [ ] Si el servidor está en Azure, `terraform destroy` en `infra/container-app`.
- [ ] Pausar la capacidad de Fabric si se ha usado.
