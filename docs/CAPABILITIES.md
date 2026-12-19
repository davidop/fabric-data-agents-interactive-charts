# Qué se puede hacer hoy y qué falta por validar

**Fecha de consulta de todas las fuentes:** 17 de diciembre de 2026, salvo las filas de idioma y capacidad de prueba, del 18. Todo sale de documentación oficial. En un tenant se ha probado el despliegue del Data Agent hasta su endpoint MCP (V01 a V03) y, el 19 de diciembre, el widget en Microsoft 365 Copilot con los datos que responde ese Data Agent, con una persona y un intento por pregunta (V04, en parte). Las pruebas anteriores del widget en Copilot ([V06](../specs/001-graficos-conversacionales/tasks.md#registro-de-v06) y [V09](../specs/001-graficos-conversacionales/tasks.md#registro-de-v09)) usaron un servidor con respuestas preparadas, retirado ese mismo día.

| Estado | Qué significa aquí |
|---|---|
| **DISPONIBLE** | Microsoft lo da por disponible de forma general, o lo documenta sin marcarlo como vista previa |
| **VISTA PREVIA** | Microsoft lo marca como *preview*: puede cambiar y no está pensado para producción |
| **NO SOPORTADO** | Microsoft dice expresamente que no funciona |
| **REQUIERE VALIDACIÓN** | La documentación no lo aclara o se contradice; hay que probarlo |

## Resumen: ¿dónde puedo ver un gráfico?

| Vía | Fabric | Microsoft 365 Copilot | Copilot Studio | Teams |
|---|---|---|---|---|
| Gráfico nativo del Data Agent | DISPONIBLE | NO SOPORTADO | REQUIERE VALIDACIÓN | NO SOPORTADO |
| *Code interpreter* sobre la respuesta del agente | No aplica | DISPONIBLE | REQUIERE VALIDACIÓN | DISPONIBLE, desde Copilot en Teams |
| Widget de MCP Apps (**la vía de esta demo**) | No aplica | DISPONIBLE, con un agente declarativo | DISPONIBLE, en Microsoft Copilot y en el chat de vista previa | NO SOPORTADO para agentes de Copilot Studio. REQUIERE VALIDACIÓN para agentes declarativos |
| Widget HTML enviado por un bot propio | No aplica | No aplica | No aplica | VISTA PREVIA |

**La conclusión para la charla:** en Microsoft 365 Copilot se puede ofrecer un gráfico interactivo propio con MCP Apps. En Teams existen vías, pero la de esta demo no está confirmada.

**Si no necesitas decidir cómo es el gráfico,** mira antes [Fabric IQ](#fabric-iq-la-alternativa-sin-servidor-propio): responde en Copilot sobre modelos semánticos de Power BI sin construir un servidor.

## Detalle

### Data Agent y sus gráficos

| Capacidad | Estado | Qué implica | Fuente |
|---|---|---|---|
| Gráficos interactivos dentro de Fabric | DISPONIBLE desde septiembre de 2026 | Nueve tipos de gráfico, hasta 200 filas y estilos que no se pueden cambiar. Con nuestras instrucciones, que piden el bloque JSON para el servidor, no apareció el 19-12-2026 en el portal: texto, JSON y tabla, con el entorno Estándar y con el preliminar | [Novedades](https://learn.microsoft.com/fabric/fundamentals/whats-new#generally-available-features) · [Gráficos](https://learn.microsoft.com/fabric/data-science/data-agent-visuals) |
| Esos gráficos en el SDK, Microsoft 365 Copilot, Teams o Foundry | NO SOPORTADO | Es la razón de ser de esta demo | [Limitaciones](https://learn.microsoft.com/fabric/data-science/data-agent-visuals#limitations) |
| Reconstruir el gráfico a partir de su especificación | REQUIERE VALIDACIÓN | Se emite en los pasos de la ejecución, pero no consta que el endpoint MCP la devuelva | [Limitaciones](https://learn.microsoft.com/fabric/data-science/data-agent-visuals#limitations) |
| Data Agent publicado como servidor MCP | DISPONIBLE | Una sola herramienta; el ejemplo oficial lee solo bloques de texto. Sin publicar, el endpoint da error | [Servidor MCP](https://learn.microsoft.com/fabric/data-science/data-agent-mcp-server) |
| Registro dinámico de clientes en ese endpoint | NO SOPORTADO | El cliente debe obtener por su cuenta el token de Fabric | [Servidor MCP](https://learn.microsoft.com/fabric/data-science/data-agent-mcp-server#how-it-works) |
| Llamar a ese endpoint en nombre de la persona | REQUIERE VALIDACIÓN | Foundry documenta el permiso delegado `DataAgent.Execute.All`; no consta para un servidor propio | [Delegación en Foundry](https://learn.microsoft.com/azure/foundry/agents/how-to/configure-user-delegation) |
| Modelo semántico como fuente | DISPONIBLE | Basta permiso de lectura sobre el modelo; no hace falta acceso al workspace | [Permisos](https://learn.microsoft.com/fabric/data-science/data-agent-sharing) |
| Preguntas, instrucciones y ejemplos en otro idioma que el inglés | NO SOPORTADO | Por eso el agente de esta demo está en inglés (D-26). Los nombres del modelo pueden seguir en español | [Limitaciones](https://learn.microsoft.com/fabric/data-science/concept-data-agent#limitations) |
| Data Agent en una capacidad de prueba | NO SOPORTADO | Hace falta una F2 o superior de pago, o una P1 | [Prueba de Fabric](https://learn.microsoft.com/fabric/fundamentals/fabric-trial) |
| Consultas de ejemplo sobre un modelo semántico | VISTA PREVIA | Ver la contradicción C-01 | [Modelos semánticos](https://learn.microsoft.com/fabric/data-science/data-agent-semantic-model-sources#configuration-previews) |

### Microsoft 365 Copilot y Teams

| Capacidad | Estado | Qué implica | Fuente |
|---|---|---|---|
| Publicar un Data Agent en Microsoft 365 Copilot | DISPONIBLE | El orquestador de Copilot puede reescribir la respuesta | [Microsoft Copilot](https://learn.microsoft.com/fabric/data-science/data-agent-microsoft-365-copilot) |
| Gráficos con *code interpreter* a partir de la respuesta | DISPONIBLE | La documentación lo menciona también dentro de Teams. Probado el 19 de diciembre de 2026 con `da_ventas`: por la mañana no lo dibujó; por la tarde, la misma pregunta trajo un gráfico de barras sin ejes. Lo genera Copilot con cifras que escribe el modelo | [Microsoft Copilot](https://learn.microsoft.com/fabric/data-science/data-agent-microsoft-365-copilot#how-it-works) |
| MCP Apps en agentes declarativos | DISPONIBLE desde marzo de 2026 | Servidor MCP remoto, con OAuth 2.1 o SSO de Entra. Anónimo, solo en desarrollo: así lo hemos probado nosotros el 17 de diciembre de 2026 | [Disponibilidad](https://learn.microsoft.com/power-apps/maker/model-driven-apps/generate-mcp-app-widgets) · [MCP Apps](https://learn.microsoft.com/plugins/plugin-mcp-apps) |
| Descubrimiento de herramientas MCP al ejecutarse | DISPONIBLE | El paquete del agente no lleva una copia de la herramienta. Copilot valida los cambios antes de usarlos | [Descubrimiento dinámico](https://learn.microsoft.com/plugins/plugin-dynamic-tool-discovery) |
| Pantalla completa del widget | DISPONIBLE, no en todos los hosts | Hay que comprobarlo antes de mostrar el botón | [Solución de problemas](https://learn.microsoft.com/plugins/plugin-mcp-apps-troubleshooting#fullscreen-doesnt-work-in-some-copilot-hosts) |
| Ese mismo widget al abrir el agente declarativo desde Teams | REQUIERE VALIDACIÓN | La documentación consultada no publica una lista de hosts compatibles. La presentación cuenta un ensayo en Copilot dentro de Teams web con respuestas preparadas, en el que se ocultó y recuperó una serie. Con el Data Agent real, sin probar (V07) | [MCP Apps](https://learn.microsoft.com/plugins/plugin-mcp-apps) |
| Widgets HTML de un bot propio en Teams | VISTA PREVIA | Admite widgets de un servidor MCP. Su contenido no se puede exportar con las API de exportación | [Widgets HTML](https://learn.microsoft.com/microsoftteams/platform/html-widgets/send-html-widgets) · [Widgets de MCP](https://learn.microsoft.com/microsoftteams/platform/html-widgets/serve-html-widgets) |

### Fabric IQ, la alternativa sin servidor propio

Responde directamente sobre informes y modelos semánticos de Power BI. No usa el Data Agent.

| Capacidad | Estado | Qué implica | Fuente |
|---|---|---|---|
| Preguntar a un informe o a un modelo semántico desde Microsoft 365 Copilot | DISPONIBLE desde septiembre de 2026 | Respeta los permisos y la seguridad por filas de cada persona. Requiere licencia Microsoft 365 Copilot Premium | [Copilot Chat](https://learn.microsoft.com/fabric/iq/connectors/microsoft-365-copilot-overview) · [Novedades](https://learn.microsoft.com/fabric/fundamentals/whats-new#generally-available-features) |
| Un agente declarativo propio sobre Fabric IQ, con gráficos de *code interpreter* | DISPONIBLE | Se le pueden dar pautas sobre el gráfico, pero lo genera Copilot. Puede añadir espera | [Agente declarativo](https://learn.microsoft.com/fabric/iq/connectors/declarative-agent) |
| Gráfico interactivo en la respuesta, sin *code interpreter* | REQUIERE VALIDACIÓN | Las novedades de Copilot dicen que la capacidad `Fabric` permite "visualizar" datos; la referencia del manifiesto solo habla de basar las respuestas en ellos | [Novedades de Copilot](https://learn.microsoft.com/microsoft-365/copilot/extensibility/whats-new#october-2026) · [Manifiesto 1.9](https://learn.microsoft.com/microsoft-365/copilot/extensibility/declarative-agent-manifest-1.9#fabric-object) |

**Cuándo compensa la vía de esta demo:** cuando hay que decidir el tipo y el aspecto del gráfico, comprobar los datos antes de dibujarlos o usar fuentes del Data Agent que no son de Power BI.

### Copilot Studio

| Capacidad | Estado | Qué implica | Fuente |
|---|---|---|---|
| Data Agent como herramienta (Fabric IQ Data MCP) | DISPONIBLE desde agosto de 2026 | Requiere un agente sobre el *harness* de GitHub Copilot | [Novedades](https://learn.microsoft.com/fabric/fundamentals/whats-new#generally-available-features) · [Como herramienta](https://learn.microsoft.com/fabric/data-science/data-agent-microsoft-copilot-studio-tool) |
| Data Agent como agente conectado | VISTA PREVIA | Es la experiencia anterior. Microsoft no la admite en Microsoft 365 Copilot; solo la ha validado en Teams | [Agente conectado](https://learn.microsoft.com/fabric/data-science/data-agent-microsoft-copilot-studio) |
| MCP Apps en Microsoft Copilot y en el chat de vista previa | DISPONIBLE | Conectar un servidor MCP no basta: la herramienta debe declarar su interfaz | [MCP Apps](https://learn.microsoft.com/microsoft-copilot-studio/agents-experience/mcp-apps) |
| MCP Apps en Teams o en el chat web | NO SOPORTADO | Un agente de Copilot Studio publicado en Teams no mostrará el widget | [MCP Apps](https://learn.microsoft.com/microsoft-copilot-studio/agents-experience/mcp-apps) |
| Gráfico nativo del Data Agent en Copilot Studio | REQUIERE VALIDACIÓN | La lista oficial de clientes sin soporte no nombra Copilot Studio | [Limitaciones](https://learn.microsoft.com/fabric/data-science/data-agent-visuals#limitations) |

### Seguridad y gobierno

| Capacidad | Estado | Qué implica | Fuente |
|---|---|---|---|
| Seguridad por filas y columnas a través del agente | DISPONIBLE | Se aplica con la identidad de quien pregunta | [Permisos](https://learn.microsoft.com/fabric/data-science/data-agent-sharing) |
| Autenticación "Maker" en Copilot Studio | DISPONIBLE, con riesgo | Todo el mundo ve los datos con el acceso de quien creó el agente | [Como herramienta](https://learn.microsoft.com/fabric/data-science/data-agent-microsoft-copilot-studio-tool#step-5-select-the-authentication-mode) |
| Consultar el agente con una *service principal* | VISTA PREVIA | Ver la contradicción C-02. Esta demo no la usa para preguntar | [Service principal](https://learn.microsoft.com/fabric/data-science/data-agent-service-principal) |
| Respuestas dentro del límite de cumplimiento de Fabric | NO SOPORTADO como garantía | Al consumir el agente desde fuera, la respuesta puede salir de ese límite o de la región | [Ajustes del tenant](https://learn.microsoft.com/fabric/data-science/data-agent-tenant-settings) |

### Despliegue como código

| Capacidad | Estado | Qué implica | Fuente |
|---|---|---|---|
| Definición del Data Agent en archivos | DISPONIBLE | Esquema JSON documentado | [Definición](https://learn.microsoft.com/rest/api/fabric/articles/item-management/definitions/data-agent-definition) |
| Control de código fuente del Data Agent | VISTA PREVIA | No se debe editar a mano la carpeta `published/` | [Control de código](https://learn.microsoft.com/fabric/data-science/data-agent-source-control) |
| Publicar el agente con el SDK de Python | VISTA PREVIA | Funciona fuera de Fabric. Publicarlo en Microsoft 365 Copilot todavía se hace desde Fabric | [SDK](https://learn.microsoft.com/fabric/data-science/fabric-data-agent-sdk#publish-the-data-agent) |
| Alojar un servidor MCP propio en Azure Container Apps | DISPONIBLE | Con cero copias mínimas, la primera pregunta puede tardar entre 10 y 30 segundos más. Con una fija no hay espera. Desplegado así en [V09](../specs/001-graficos-conversacionales/tasks.md#registro-de-v09) | [Problemas frecuentes](https://learn.microsoft.com/azure/container-apps/mcp-troubleshooting#cold-start-latency) |

## Contradicciones en la documentación

Dos páginas oficiales dicen cosas distintas. Conviene saberlo antes de que lo pregunten.

| ID | Tema | Una página dice | Otra dice | Cómo lo tratamos |
|---|---|---|---|---|
| C-01 | Consultas de ejemplo en modelos semánticos | [Admitidas, en vista previa](https://learn.microsoft.com/fabric/data-science/data-agent-semantic-model-sources#configuration-previews) | [No admitidas](https://learn.microsoft.com/fabric/data-science/data-agent-source-control#root-structure) | No las usamos |
| C-02 | *Service principal* para preguntar al agente | [Admitida, en vista previa](https://learn.microsoft.com/fabric/data-science/data-agent-service-principal) | [Solo para despliegue](https://learn.microsoft.com/fabric/data-science/data-agent-source-control#limitations-and-considerations) | Las consultas van con la identidad de la persona |

## Requisitos para probarlo de verdad

- Capacidad de Fabric F2 o superior, de pago, o Power BI Premium P1 con Fabric activado. La de prueba no sirve. `infra/fabric-capacity` crea una F2 con Terraform.
- Copilot y Azure OpenAI activados en los ajustes del tenant de Fabric. Fuera de la UE y de Estados Unidos, también el procesamiento y el almacenamiento entre regiones.
- Fabric y Microsoft 365 Copilot en el mismo tenant y con la misma cuenta.
- Licencia de Microsoft Copilot o suscripción comercial de Office 365, según la vía.
- Permiso para cargar aplicaciones personalizadas.
