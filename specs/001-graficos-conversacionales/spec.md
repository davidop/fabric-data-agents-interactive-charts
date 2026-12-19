# Spec 001 · De una pregunta a un gráfico interactivo

**Estado:** aprobada · **Contrato ejecutable:** [`solution.yml`](solution.yml)

## Problema

Contoso Retail tiene sus ventas en Microsoft Fabric, pero para ver una tendencia hay que abrir un informe. Un Fabric Data Agent ya responde en lenguaje natural y dibuja gráficos, pero [solo los muestra dentro de Fabric](../../docs/CAPABILITIES.md). En Microsoft 365 Copilot, donde trabaja la gente, la respuesta llega sin ese gráfico.

## Resultado esperado

Una persona pregunta por las ventas en Microsoft 365 Copilot y recibe un gráfico con el que puede interactuar, con cifras que salen del modelo semántico y con sus propios permisos. La demo se puede ensayar completa en local, sin tenant, y dice en todo momento qué es real y qué es simulado.

## Requisitos funcionales

| ID | Requisito | Criterio de aceptación |
|---|---|---|
| RF-01 | Un conjunto de ventas sintéticas con volumen suficiente para dibujar tendencias. | El CSV cubre los 12 meses de 2025, 4 regiones y 5 productos. Generarlo dos veces con la misma semilla produce el mismo archivo. |
| RF-02 | El notebook convierte el CSV en un modelo en estrella dentro del Lakehouse. | `fact_ventas` tiene tantas filas como el CSV. `Ingresos = Cantidad × PrecioUnitario`, `Coste = Cantidad × CosteUnitario`, `Margen = Ingresos − Coste`. Un producto sin coste conocido detiene la ejecución. |
| RF-03 | Un modelo semántico de Power BI define las medidas de negocio. | Existen las medidas Ingresos, Coste, Margen y Margen %. `Margen %` es margen total entre ingresos totales, no una media de porcentajes. Tablas, columnas y medidas tienen descripción. |
| RF-04 | Un Data Agent responde preguntas de ventas sobre el modelo semántico. | Su única fuente es el modelo semántico y sus instrucciones definen el formato de los datos que acompañan a la respuesta. Instrucciones, descripciones y preguntas van en inglés, el único idioma que Microsoft admite. |
| RF-05 | Un servidor MCP propio convierte la pregunta en un gráfico. | Expone una sola herramienta, `ask_sales_chart`, cuyo único argumento es la pregunta. El modelo del host nunca le pasa cifras. |
| RF-06 | Los datos del gráfico cumplen un contrato versionado, `ChartSpec`. | Las respuestas se validan contra un JSON Schema: tipo de gráfico, título, ejes, series, filas, origen y si los datos están recortados. Admite línea, columnas, columnas apiladas y circular, con 200 filas como máximo. Una columna que llega con el nombre de su tabla delante, como `Región Región` o `Fecha Mes`, cuenta como la columna del modelo (`Región`, `Mes`); no se cambia ningún otro dato. |
| RF-07 | Si no hay datos válidos, no hay gráfico. | Una respuesta mal formada, vacía o fuera de contrato devuelve el texto del agente y el motivo. Nunca se completan ni se inventan valores. |
| RF-08 | El gráfico es interactivo dentro de la conversación. | Se puede ver el valor de cada punto, filtrar por serie, cambiar a otro tipo compatible y ver los mismos datos en una tabla. |
| RF-09 | Un agente declarativo lleva la experiencia a Microsoft 365 Copilot. | El manifiesto apunta al servidor MCP mediante marcadores, sin URL ni IDs reales. |

## Requisitos no funcionales

| ID | Requisito | Criterio de aceptación |
|---|---|---|
| RNF-01 | La infraestructura es reproducible. | Terraform crea un workspace por cada entorno de `solution.yml`. |
| RNF-02 | El repositorio no contiene secretos ni IDs de entorno. | La puerta rechaza en `fabric-src/` cualquier GUID que no sea un `logicalId` del repositorio o un `elements[].id` del Data Agent. |
| RNF-03 | Todo se puede ensayar sin tocar Fabric. | Despliegue, publicación del agente y smoke test admiten `--dry-run`; Terraform se prueba con un proveedor simulado; el servidor MCP arranca por defecto con respuestas preparadas, que reconocen cada pregunta de la demo en español y en inglés, como la pasa el agente al Data Agent. |
| RNF-04 | Lo simulado se distingue de lo real. | Todo gráfico hecho con respuestas preparadas muestra la etiqueta "Datos simulados". El README separa ENSAYO, SIMULADO y REAL. |
| RNF-05 | Cada persona ve solo los datos que le corresponden. | El servidor consulta Fabric con la identidad de quien pregunta. En modo `fabric` se niega a arrancar sin autenticación configurada y no existe ninguna vía que use una identidad compartida. |
| RNF-06 | Las cifras del gráfico son correctas. | Para cada pregunta de la demo, un test compara los totales del gráfico con los calculados directamente desde el CSV. |
| RNF-07 | El widget es autónomo y accesible. | Es un único HTML sin peticiones a dominios externos. Se usa con teclado, tiene una tabla equivalente, respeta los temas claro y oscuro y cubre los estados de carga, vacío y error. |
| RNF-08 | Ningún cambio se integra sin validación. | Cada PR pasa la puerta, los tests de Python y Node, la compilación del widget y los tests de Terraform. |
| RNF-09 | Las afirmaciones sobre el producto son verificables. | Cada fila de `docs/CAPABILITIES.md` tiene estado, fuente oficial y fecha de consulta. |
| RNF-10 | El servidor simulado se puede alojar en Azure durante la sesión. | Terraform crea un servidor con dirección https propia, siempre encendido, con una sola copia y sin secretos, y lo borra entero. Sin configuración de Fabric, solo sirve datos simulados. Se prueba con un proveedor simulado. |
| RNF-12 | El servidor con datos reales se puede crear y borrar con Terraform. | Con la variable `fabric`, Terraform crea además una aplicación de Entra que expone el permiso `mcp.access` y pide el delegado `DataAgent.Execute.All`, su secreto, el consentimiento de administrador y un servidor en modo `fabric` que recibe el secreto como secreto del contenedor, no como variable en claro. Lo borra todo con `terraform destroy`. Se prueba con un proveedor simulado. |
| RNF-11 | La capacidad de Fabric para la verificación real se puede crear y borrar con Terraform. | Terraform crea una capacidad F2 en su propio grupo de recursos y la borra entera. Se prueba con un proveedor simulado. |

## Preguntas de la demo

Las cinco preguntas, con el gráfico y las filas que debe producir cada una, están en [`solution.yml`](solution.yml). Hay una sexta que no se puede responder con los datos y que demuestra RF-07.

## Preguntas abiertas

Solo se resuelven con un tenant. Hasta entonces, ni el código ni la charla las dan por hechas.

| ID | Pregunta | Por qué importa | Se resuelve en |
|---|---|---|---|
| P-01 | ¿El endpoint MCP del Data Agent devuelve la especificación del gráfico o solo texto? | Decide de dónde salen los datos del `ChartSpec`. | V04 |
| P-02 | ¿El agente respeta siempre el bloque de datos que piden sus instrucciones? | Es un modelo de lenguaje: el formato no está garantizado. | V04 |
| P-03 | ¿Qué permisos delegados necesita el servidor para llamar al endpoint en nombre del usuario? | Condiciona el registro de la aplicación en Entra ID. La documentación de Foundry indica `DataAgent.Execute.All`; falta comprobarlo con este servidor. | V05 |
| P-04 | ¿Se ve el widget de un agente declarativo al abrirlo desde Teams? | El abstract menciona Teams y la documentación consultada no lo aclara. | V07 |

## Fuera de alcance

- Alojar en Azure el servidor con datos reales. Necesita la autenticación y los secretos que se comprueban en V05.
- Un bot de Teams con widgets HTML. Se documenta, pero no se construye: la función está en vista previa.
- Consultas de ejemplo en el modelo semántico. Están en vista previa y el formato de su archivo no está documentado.
- Informe de Power BI, presentación de la charla y producción.

## Supuestos

- Los datos de ventas y los costes por producto son sintéticos. Contoso Retail es ficticia.
- La capacidad de Fabric es F2 o superior, de pago. La de prueba no admite Data Agents. Puede existir ya o crearse con `infra/fabric-capacity` (D-25).
- Para la verificación real, Fabric y Microsoft 365 Copilot están en el mismo tenant.
