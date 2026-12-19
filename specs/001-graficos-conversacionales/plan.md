# Plan técnico · Spec 001

## Recorrido de una pregunta

```mermaid
sequenceDiagram
    actor U as Persona
    participant H as Microsoft 365 Copilot
    participant S as Servidor MCP propio
    participant D as Data Agent (endpoint MCP)
    participant M as Modelo semántico
    U->>H: ¿Cómo evolucionaron los ingresos?
    H->>S: ask_sales_chart(pregunta)
    S->>D: pregunta, con la identidad de la persona
    D->>M: DAX, con los permisos de la persona
    M-->>D: filas
    D-->>S: respuesta
    S->>S: valida contra ChartSpec
    alt cumple el contrato
        S-->>H: resumen + ChartSpec
        H->>S: lee ui://ventas/grafico.html
        H-->>U: gráfico interactivo
    else no lo cumple
        S-->>H: texto del agente + motivo
        H-->>U: respuesta sin gráfico
    end
```

En los tests, un Entra y un Data Agent en memoria ocupan el lugar de los reales, y un host de pruebas el de Copilot para el widget. No hay modo simulado (D-28).

## Reparto de responsabilidades

Cada recurso tiene un solo dueño.

| Capa | Herramienta | Qué gestiona | Qué no gestiona |
|---|---|---|---|
| Intención | `specs/` | Requisitos, decisiones y contrato | Artefactos desplegables |
| Infraestructura | Terraform (`microsoft/fabric`) | Workspaces, capacidad asignada y permisos | Ítems de Fabric |
| Alojamiento | Terraform (`hashicorp/azurerm`, `hashicorp/azuread`) | El servidor MCP en Azure, su aplicación de Entra y la capacidad de Fabric | La imagen, el agente y los workspaces |
| Artefactos | `fabric-cicd` | Lakehouse, notebook, modelo semántico y borrador del Data Agent | Workspaces |
| Publicación del agente | Script propio (`publish_agent.py`) | Pasar el borrador a publicado | Contenido del agente |
| Operaciones | Fabric CLI | Subir datos, ejecutar el notebook y comprobar tablas | Definiciones |
| Experiencia | Servidor MCP y widget (TypeScript) | Identidad, validación y dibujo del gráfico | Cálculo de medidas |
| Entrada | Agente declarativo | Instrucciones y conexión con el servidor MCP | Datos |

## Decisiones

| ID | Decisión | Motivo |
|---|---|---|
| D-01 | Construir un servidor MCP propio en lugar de usar el gráfico del Data Agent. | El gráfico nativo solo se dibuja dentro de Fabric. |
| D-02 | La herramienta recibe solo la pregunta. | Si el modelo del host copiara las cifras, podría alterarlas sin que nadie lo notara. |
| D-03 | Pedir al Data Agent, en sus instrucciones, un bloque JSON con las filas y validarlo siempre. | Es la vía que funciona si el endpoint solo devuelve texto. El formato no está garantizado, de ahí la validación y RF-07. |
| D-04 | Versionar solo el borrador (`draft/`) del agente y publicarlo tras el despliegue con la misma llamada que hace el SDK. | Microsoft desaconseja editar `published/` a mano, y sin publicar no hay endpoint MCP. Una sola llamada evita depender del SDK, que está en vista previa. Esa llamada no figura en la referencia pública de la API: se confirma en V03. |
| D-05 | Modelo semántico en Direct Lake sobre OneLake, con esquema en estrella. | Evita duplicar datos, y la estrella es la recomendación de Microsoft para que el agente genere buen DAX. |
| D-06 | El Data Agent apunta al modelo semántico por `logicalId` y al workspace con el GUID de ceros. | `fabric-cicd` 1.6.0 sustituye ambos al publicar y despliega el agente después del modelo. Comprobado leyendo su código, no contra un tenant. |
| D-07 | La URL de OneLake del modelo se resuelve con una regla en `parameter.yml`. | El workspace es un parámetro M llamado `WorkspaceId`, y la sustitución automática de `fabric-cicd` no reconoce esa clave. |
| D-08 | Identidad de la persona de extremo a extremo (*on-behalf-of*). | Con una identidad compartida, todo el mundo vería los datos de esa identidad y la seguridad por filas no serviría. |
| D-09 | Adaptador `fixture` por defecto. Sustituida por D-28. | La charla no depende de la red ni de un tenant, y nadie llama a Fabric sin querer. |
| D-10 | Dibujar con `@microsoft/fabric-visuals`. | Es la misma base visual que usa Fabric y cabe en un solo HTML sin red ni `eval`. La prueba y la alternativa están en el [ADR 0001](../../docs/adr/0001-libreria-de-graficos.md). |
| D-11 | Para que los roles por región se apliquen, el modelo debe leer OneLake con una conexión de identidad fija y quien pregunta debe tener solo lectura. | Con inicio de sesión único, cada persona necesita acceso directo a los datos y podría saltarse el modelo. Los roles tampoco se aplican a quien puede editarlo. La conexión se configura en el tenant y está pendiente (V05). |
| D-12 | Sustituida por D-28. Las respuestas del adaptador `fixture` se preparan desde el CSV con `scripts/data/generate_fixtures.py`. | Las cifras cuadran con los datos, pero no demuestran cómo responde el agente. Cuando se complete V04 se podrán sustituir por respuestas reales. |
| D-13 | TypeScript con el SDK de MCP v2, ejecutado directamente por Node 24. | No hay paso de compilación, y el mismo endpoint atiende a clientes con el protocolo nuevo y con el anterior. |
| D-14 | El servidor entrega el widget ya empaquetado y no arranca si falta. | Así la herramienta nunca declara una interfaz que no existe. El archivo no se guarda en Git: se genera con `npm run build`. |
| D-15 | Por defecto, el servidor solo escucha en `127.0.0.1` y solo acepta direcciones locales. `HOST` cambia dónde escucha y `PUBLIC_URL` añade una única dirección pública. Sin autenticación no arranca (D-28). | En local nadie más llega a él. Abrirlo exige dos pasos explícitos, y una dirección que no se haya declarado se rechaza. Un adaptador con datos reales y sin control de acceso impide el arranque. |
| D-16 | Validar los tokens de Entra con `jose` y canjearlos con una petición HTTP, sin MSAL. | Validar firmas a mano es un riesgo y `jose` ya venía con el SDK de MCP. El canje es una sola petición documentada. |
| D-17 | El canje se hace al comprobar el acceso, antes de atender la petición MCP, y no se guarda ningún token. | Si falta el consentimiento, la respuesta es un 401 y el cliente puede pedírselo a la persona. A cambio hay una llamada a Entra por petición, asumible en una demo. |
| D-18 | El token de Fabric solo se envía a direcciones https de `fabric.microsoft.com`. | Un error en la configuración no debe entregar la identidad de una persona a otro servidor. |
| D-19 | El agente declarativo descubre la herramienta al ejecutarse, en vez de llevar una copia. | Es el comportamiento por defecto que documenta Microsoft y evita que la copia se quede vieja. |
| D-20 | El registro de autenticación de Copilot se crea a mano y el paquete solo guarda su marcador. | Se hace una vez por tenant, y así el repositorio no lleva ningún dato del entorno. |
| D-21 | Sustituida por D-28. Un devcontainer permite ejecutar el servidor simulado en GitHub Codespaces. | Copilot llega a él sin abrir un túnel desde el equipo, que algunas empresas bloquean. Incluye SSH para manejarlo con la CLI de GitHub. No es para la sesión: se para solo si no se usa. |
| D-22 | El servidor de la sesión, simulado hasta D-28 y real desde entonces, se aloja en Azure Container Apps con una copia fija. | No se para solo, como un Codespace, ni tiene que arrancar con la primera pregunta. Se crea para esos días y se borra después. |
| D-23 | La imagen se publica a mano en GitHub Container Registry y Terraform la referencia por su resumen (`sha256`). | Es gratis para una imagen pública y Azure la descarga sin credenciales. El resumen garantiza que se ejecuta lo que se probó. |
| D-24 | La infraestructura de Azure va en su propia carpeta, separada de los workspaces. | Alojar el servidor no depende de una capacidad de Fabric, y borrarla no toca nada más. |
| D-25 | La capacidad F2 se crea con Terraform en `infra/fabric-capacity`, con su propio grupo de recursos. | Se borra con `terraform destroy` sin tocar el servidor, y cada uno tiene su propio ciclo de vida. Entre usos se pausa, porque cobra cada hora que está encendida. |
| D-26 | Las instrucciones del Data Agent, las descripciones de su fuente y las preguntas que se le hacen van en inglés. Los nombres del modelo semántico siguen en español. | Microsoft solo admite el inglés en los Data Agents. Los nombres de tablas, columnas y medidas son identificadores que comparten el contrato, las respuestas preparadas y los tests. |
| D-27 | El servidor real reutiliza `infra/container-app` en otro workspace de Terraform, con su propia aplicación de Entra. El servidor simulado no cambia. Superada por D-28: ya no hay servidor simulado. |
| D-28 | El 19 de diciembre de 2026 se retira el modo simulado: el adaptador `fixture`, sus respuestas preparadas, la etiqueta "Datos simulados", el devcontainer y el servidor simulado de Azure. El servidor solo arranca con el Data Agent real y su autenticación. | La demo compara el mismo Data Agent en Copilot sin el servidor MCP, con solo texto, y con él, con el gráfico. Las respuestas preparadas ya no aportan nada a esa comparación y podían confundirse con las reales. | El agente simulado sigue siendo el plan B de la sesión. La aplicación, su secreto y el consentimiento se crean y se borran con el servidor, en un solo `terraform destroy`. La configuración OAuth de Copilot no tiene proveedor de Terraform: la crea Agents Toolkit y se borra en el portal para desarrolladores de Teams. |

### Alternativa si D-03 no resulta fiable

Si V04 demuestra que el agente no mantiene el formato, hay dos salidas, en este orden:

1. Leer la especificación del gráfico de los pasos de la ejecución. Microsoft indica que se emite ahí, pero esa interfaz no es el endpoint MCP.
2. Que el servidor ejecute contra el modelo semántico el DAX que devuelva el agente. Las cifras serían exactas, a cambio de otra integración y otros permisos.

## Fases

| Fase | Qué se entrega | Cómo se comprueba |
|---|---|---|
| 1 | Especificación, contrato y matriz de capacidades | Aprobación de una persona |
| 2 | Datos, ítems de Fabric, Terraform, puerta y despliegue | Puerta, `pytest`, `--dry-run` y `terraform test` |
| 3 | `ChartSpec`, servidor MCP y adaptador `fixture` | Tests de contrato y cliente MCP local |
| 4 | Widget | Navegador con un host de pruebas y capturas |
| 5 | Adaptador `fabric` | Tests contra un servidor MCP simulado |
| 6 | Agente declarativo, documentación y CI | Puerta completa en GitHub Actions |
| 7 | Servidor simulado en Azure para la sesión | Tests del servidor, contenedor en local y `terraform test` |
| 8 | Fabric real: capacidad, despliegue y agente publicado | V01 a V03 |
| 9 | Gráfico con datos reales en Copilot | Tests del servidor, `terraform test` y V04 |

## Riesgos

| Riesgo | Efecto | Respuesta |
|---|---|---|
| El esquema del Data Agent o del modelo no coincide con el de un ítem exportado | El despliegue real falla | Marcar `REQUIERE EXPORTACIÓN REAL` y cubrirlo con una tarea V. No inventar el esquema. |
| El abstract promete gráficos "desde Microsoft Teams" | Expectativa que la demo no cumple | Explicar en la charla las vías que existen hoy, según la [matriz](../../docs/CAPABILITIES.md). |
| La documentación cambia antes de la sesión | Afirmaciones caducadas | Repasar la matriz el día antes de grabar o presentar (V08). |
| El Data Agent real tarda o no cumple el contrato durante la grabación | La demo se queda sin gráfico | Ensayar antes las preguntas, recortar las esperas y decirlo. Sin gráfico, el servidor muestra el texto del agente y el motivo (RF-07). |
