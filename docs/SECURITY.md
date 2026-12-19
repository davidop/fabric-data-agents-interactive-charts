# Seguridad: identidad, permisos y riesgos

Qué hace este repositorio para que cada persona vea solo sus datos, y qué queda por comprobar. Las protecciones del código tienen pruebas automáticas, con Entra y el Data Agent sustituidos en memoria. El 19 de diciembre de 2026 se comprobó en un tenant real con una sola persona: el servidor consulta el Data Agent con su identidad. **Falta comprobarlo con varias personas y roles:** es la tarea [V05](../specs/001-graficos-conversacionales/tasks.md#verificación-contra-un-tenant-real).

## La identidad, de extremo a extremo

```mermaid
sequenceDiagram
    actor P as Persona
    participant C as Microsoft 365 Copilot
    participant S as Servidor MCP
    participant E as Microsoft Entra
    participant F as Data Agent
    P->>C: pregunta
    C->>S: pregunta + token de la persona, emitido para el servidor
    S->>S: comprueba firma, tenant, destinatario, caducidad y permiso
    S->>E: canjea el token (on-behalf-of)
    E-->>S: token de la misma persona, emitido para Fabric
    S->>F: pregunta + token para Fabric
    F-->>S: solo lo que esa persona puede ver
```

| Regla | Dónde se cumple |
|---|---|
| Sin autenticación configurada, el modo `fabric` no arranca | [`fabric.ts`](../src/mcp-server/src/adapters/fabric.ts) |
| No hay identidad compartida: sin una persona detrás, no se pregunta a Fabric | [`entra.ts`](../src/mcp-server/src/entra.ts), [`fabric.ts`](../src/mcp-server/src/adapters/fabric.ts) |
| El token que llega nunca se reenvía: se canjea por otro | [`entra.ts`](../src/mcp-server/src/entra.ts) |
| El token de Fabric solo se envía a direcciones https de `fabric.microsoft.com` | [`fabric.ts`](../src/mcp-server/src/adapters/fabric.ts) |
| Los datos reales no se sirven sin control de acceso | [`http.ts`](../src/mcp-server/src/http.ts) |

## Qué decide qué datos ve cada persona

El servidor transmite la identidad, pero **quien filtra es Fabric**. Los roles por región del modelo semántico solo sirven si se cumplen estas condiciones:

- **La persona no puede editar el modelo.** Los roles no se aplican a quien tiene permiso de escritura, y eso incluye a Colaborador, Miembro y Administrador del workspace.
- **La persona no puede saltarse el modelo.** Con Direct Lake e inicio de sesión único necesita leer los datos en OneLake. Microsoft recomienda [reglas en OneLake o una conexión con identidad fija](https://learn.microsoft.com/fabric/fundamentals/direct-lake-security-integration). Ese paso no está configurado en este repositorio.
- **Nadie responde en su lugar.** En Copilot Studio, la autenticación ["Maker"](https://learn.microsoft.com/fabric/data-science/data-agent-microsoft-copilot-studio-tool#step-5-select-the-authentication-mode) hace que todo el mundo vea los datos con el acceso de quien creó el agente. Esta demo no la usa.

Cómo comprobarlo: dos personas con roles distintos, solo con lectura, hacen la misma pregunta. Cada una debe ver su región.

## Datos que salen de Fabric

- Al preguntar desde fuera de Fabric, la respuesta puede salir de su [límite de cumplimiento o de la región](https://learn.microsoft.com/fabric/data-science/data-agent-tenant-settings). Consúltalo con quien lleve el cumplimiento antes de usar datos reales.
- La respuesta pasa por Microsoft 365 Copilot: el texto y las filas del gráfico llegan a la conversación.
- El servidor no guarda preguntas, respuestas ni tokens. Si el Data Agent devuelve un error, su mensaje se escribe en la consola del servidor y puede contener datos. A la persona le llega un texto genérico.

## Instrucciones maliciosas

Una pregunta, o un texto guardado en los datos, puede intentar cambiar el comportamiento del agente (*prompt injection*). No hay una defensa completa; lo que se hace es limitar el daño:

- La única herramienta es de solo lectura y recibe solo la pregunta. No hay nada que borrar, enviar ni modificar.
- Se consulta con los permisos de la persona, así que una instrucción maliciosa no da acceso a más datos.
- Los datos del gráfico deben cumplir el [contrato](../src/mcp-server/schema/chart-spec.schema.json): lo que sobra o no encaja se rechaza.
- Las instrucciones del Data Agent y del agente declarativo piden tratar los datos como datos.

**Riesgo que queda:** el texto de la respuesta no se filtra. Si los datos contienen un mensaje engañoso, puede llegar a la conversación.

## El widget

- Es un único HTML que no pide nada a otros dominios ni usa `eval`. Las pruebas lo ejecutan con una política de seguridad de contenido (CSP) que bloquea ambas cosas.
- Los textos se dibujan como texto, nunca como HTML.
- No recibe ningún token.

## La dirección pública

Copilot necesita una dirección https pública. Por defecto, el servidor solo escucha en el equipo donde se ejecuta, así que la demo lo aloja en un [servidor temporal en Azure](../infra/container-app/main.tf). **Mientras está abierto, cualquiera que conozca la dirección puede llegar al servidor**, pero no pasa de la autenticación.

- Toda petición necesita un token válido de Microsoft Entra. Sin la configuración de Entra y del Data Agent, el servidor no arranca.
- Si usas un túnel para probarlo desde tu equipo, recuerda que publica lo que haya en el puerto, sea o no este servidor. Si tu empresa bloquea los túneles, no busques otra forma de abrirlos: pide permiso o usa un servidor que no esté en el equipo.
- El servidor rechaza las peticiones dirigidas a cualquier dirección que no sea local o la de `PUBLIC_URL`.
- En Azure hay una sola copia, así que el gasto de cómputo está acotado. El tráfico no lo está: una alerta de presupuesto avisa, pero no lo corta.
- Ciérralo al terminar. En Azure, con `terraform destroy`.

## Secretos

- Solo van en `.env` y en los archivos `.env.*`, que Git ignora. Las plantillas `.sample` no llevan valores.
- El servidor usa su propia aplicación de Entra, distinta de la que despliega. Su único permiso en Fabric debería ser el delegado para ejecutar el Data Agent.
- La validación rechaza identificadores de entorno en `fabric-src/`, y un test hace lo mismo con el paquete del agente declarativo.

## Límites conocidos

| Límite | Consecuencia |
|---|---|
| El permiso delegado `DataAgent.Execute.All` está documentado para Foundry, no para un servidor propio | Hay que confirmarlo en V05 |
| La respuesta 401 no incluye el detalle que piden algunas políticas de acceso condicional | Si el tenant exige pasos extra al iniciar sesión, puede que Copilot no sepa pedirlos |
| No hay límite de peticiones ni registro de auditoría | Es una demo: no la pongas en producción |
