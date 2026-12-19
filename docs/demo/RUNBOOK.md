# Guion de la demo

**De los datos a la acción: gráficos interactivos con Microsoft Fabric Data Agents y Copilot**
Fabric Christmas Presents 2026 · David Oliva y Érika Cepeda

Para grabarla en vídeo, usad el [guion de grabación](GRABACION.md).

La demo compara dos agentes en Microsoft 365 Copilot, con los datos reales del mismo Data Agent de Fabric:

| | Qué es | Qué se ve | Estado |
|---|---|---|---|
| **`da_ventas`** | El Data Agent publicado directamente desde Fabric | Texto y tablas; a veces Copilot improvisa un gráfico | ✅ Probado el 19 de diciembre de 2026 |
| **Gráficos de ventas · Fabric** | Nuestro agente: el servidor MCP pregunta al Data Agent con la identidad de quien está en Copilot | El gráfico interactivo | ⏳ Probado con una persona y un intento por pregunta. Faltan [V04 y V05](../../specs/001-graficos-conversacionales/tasks.md#verificación-contra-un-tenant-real) |

A `da_ventas` hay que preguntarle **en inglés**, el único idioma que admite el Data Agent. A Gráficos de ventas · Fabric, en español: el agente le pasa la pregunta en inglés.

**No pulséis los botones que sugiere Copilot al final de cada respuesta.** Pueden llevar a preguntas que el modelo no sabe responder.

## Antes de la sesión

El día antes:

- [ ] Repasar las fuentes de la [matriz de capacidades](../CAPABILITIES.md) (V08) y actualizar la diapositiva 17, «¿Hasta dónde llega nuestra prueba?».
- [ ] Encender la capacidad de Fabric y ensayar el guion entero con los dos agentes, en el equipo de la sesión.
- [ ] Anotar cuánto tarda cada respuesta.

Una hora antes:

- [ ] Capacidad de Fabric activa. Si está pausada, ninguno de los dos agentes responde.
- [ ] Haber iniciado sesión en Gráficos de ventas · Fabric y pulsado **Permitir**, con la cuenta de la demo. Los pasos están en el [README](../../README.md#llévalo-a-microsoft-365-copilot).
- [ ] Hacer la primera pregunta una vez con cada agente: la primera respuesta tras encender la capacidad es la más lenta.
- [ ] Abrir la presentación en local, que funciona sin red: `python -m http.server 8000 --directory slides`.
- [ ] Abrir en VS Code `stage_config.json` del Data Agent y `chart-spec.schema.json`.
- [ ] Zoom del navegador al 150 % y notificaciones desactivadas.

## Guion, 12 minutos

Los tiempos son una propuesta: ajustadlos en el ensayo. Cada respuesta tarda entre 20 y 60 segundos: contad algo mientras carga.

### 1. El caso · 1 min

**Enseñar:** la diapositiva 3, «Noviembre ha ido regular. ¿A qué región llamo primero?».

> "Las ventas ya están en Fabric. El problema es que para ver una tendencia hay que abrir un informe, y no hay un informe para cada pregunta."

### 2. El Data Agent, sin MCP · 3 min

**Con `da_ventas`, preguntar:** How did revenue evolve month by month in 2025?

- **Qué se ve:** texto y una tabla con 44,237.85 en enero y 95,484.80 en diciembre. A veces Copilot improvisa además un gráfico de barras sin ejes: decid que no es del Data Agent y que sus cifras las escribe el modelo.
- **Decir:** "Las cifras son correctas, pero para ver la tendencia hay que leer doce números."

**Preguntar:** What sales will we have in 2027?

- **Qué pasó en la prueba:** el Data Agent dijo que no hay previsiones, pero Copilot añadió cuatro escenarios de crecimiento y llamó "actual sales" a las ventas sintéticas de 2025.
- **Decir:** "Si el modelo puede escribir las cifras, acaba escribiéndolas." Si hoy no lo repite, contad lo que pasó en la prueba.

### 3. El mismo Data Agent, con nuestro gráfico · 2 min

**Con Gráficos de ventas · Fabric, preguntar:** ¿Cómo evolucionaron los ingresos mes a mes en 2025?

- **Hacer:** pasar el ratón por diciembre y cambiar a Tabla.
- **Decir:** "Las mismas cifras, de 44.238 € en enero a 95.485 € en diciembre. Y no es una imagen: puedo ver cada valor."

### 4. La pregunta que lleva a una decisión · 3 min

**Preguntar:** ¿Cómo evolucionó el porcentaje de margen de cada región mes a mes?

- **Decir:** "En noviembre subieron los ingresos. Mirad qué pasó con el margen: baja en las cuatro regiones, y en Andalucía llega al 17,7 %."
- **Preguntar al público:** "¿Repetiríais la campaña?"

### 5. La pregunta sin respuesta · 1 min

**Preguntar:** ¿Qué ventas tendremos en 2027?

- **Qué se ve:** un texto, el motivo y ningún gráfico.
- **Decir:** "Aquí Copilot solo pasa la pregunta. Las cifras vienen del Data Agent o no vienen."

### 6. Cómo está hecho · 2 min

**Enseñar,** en este orden:

1. `fabric-src/da_ventas.DataAgent/Files/Config/draft/stage_config.json`: lo que le pedimos al Data Agent, una frase y un bloque con los datos.
2. `src/mcp-server/schema/chart-spec.schema.json`: lo que el servidor acepta.
3. `python scripts/sdd/validate_spec.py`: menos de un segundo, todo en `[OK]`.

> "Copilot pasa la pregunta, nunca las cifras. Si tuviera que copiarlas, podría cambiar una sin que nadie lo notara."

## Si algo falla

| Si falla… | Haced esto |
|---|---|
| Un agente no responde | Comprobad que la capacidad está activa y repetid en una conversación nueva |
| Gráficos de ventas · Fabric pide iniciar sesión | Hacedlo y repetid la pregunta |
| Copilot, Azure o Fabric siguen sin responder | Decidlo y contadlo con la diapositiva de la arquitectura. La maqueta de la diapositiva 15, [«¿Por qué quiero ver también la tabla?»](https://davidop.github.io/fabric-data-agents-interactive-charts/#/pregunta), enseña las cifras del CSV, pero no es la respuesta de ningún agente: presentadla como maqueta |
| La red | La presentación abierta en local funciona sin ella. La demo, no |

No dediquéis más de un minuto a arreglar nada en directo.

## Preguntas probables

| Pregunta | Respuesta corta |
|---|---|
| ¿Funciona en Teams? | Con este agente está por confirmar. Hay otras vías: [matriz de capacidades](../CAPABILITIES.md) |
| ¿Por qué no usar el gráfico del Data Agent? | Porque solo se ve dentro de Fabric |
| ¿Y Fabric IQ? | Responde en Copilot sobre modelos de Power BI sin programar un servidor. Si basta con eso, es lo primero que hay que probar. Esta demo es para decidir cómo es el gráfico y comprobar los datos: [matriz de capacidades](../CAPABILITIES.md#fabric-iq-la-alternativa-sin-servidor-propio) |
| ¿Y Copilot Studio? | Muestra MCP Apps en Microsoft Copilot, pero no en Teams ni en el chat web |
| ¿Cada persona ve solo sus datos? | El servidor pregunta con su identidad, pero el filtro lo pone Fabric y hay que configurarlo. Aún no lo hemos probado (V05): David y Érika pueden editar el workspace, así que la seguridad por filas no se les aplica. Hace falta una cuenta de lectura con un rol de región: [seguridad](../SECURITY.md) |
| ¿Puede inventarse un gráfico? | Si los datos no cumplen el contrato, no lo dibuja. Una cifra errónea con el formato correcto sí pasaría, por eso importan el modelo semántico y las preguntas con respuesta conocida |
| ¿Cuánto cuesta? | Hace falta una capacidad de Fabric F2 o superior, de pago, y licencia de Copilot |

## Al terminar

- [ ] Pausar la capacidad de Fabric.
- [ ] Cuando ya no haga falta la demo, `terraform destroy` en el workspace `fabric` de `infra/container-app`.
