# Tareas · Spec 001

Cada tarea indica los requisitos que cubre y el artefacto que la demuestra. La puerta de validación comprueba ambas cosas en las tareas hechas. Las tachadas se retiraron con el modo simulado el 19 de diciembre de 2026 (D-28) y la puerta no las cuenta.

## Fase 1 · Especificación

- [x] T01 (RNF-09): documentar qué permite hoy cada plataforma → `docs/CAPABILITIES.md`

## Fase 2 · Fabric como código

- [x] T02 (RF-01): generar las ventas sintéticas con semilla fija → `scripts/data/generate_sales.py`
- [x] T03 (RF-02): definir el Lakehouse → `fabric-src/lh_ventas.Lakehouse/.platform`
- [x] T04 (RF-02): transformar el CSV en un modelo en estrella → `fabric-src/nb_transformar_ventas.Notebook/notebook-content.py`
- [x] T05 (RF-03, RNF-05): definir el modelo semántico, sus medidas y un rol de seguridad por región → `fabric-src/sm_ventas.SemanticModel/definition/model.tmdl`
- [x] T06 (RF-04): definir el Data Agent y sus instrucciones → `fabric-src/da_ventas.DataAgent/Files/Config/draft/stage_config.json`
- [x] T07 (RNF-02): crear la puerta de validación, incluida la excepción de `elements[].id` → `scripts/sdd/validate_spec.py`
- [x] T08 (RNF-01): crear un workspace por entorno → `infra/terraform/main.tf`
- [x] T09 (RNF-02): parametrizar por entorno → `fabric-src/parameter.yml`
- [x] T10 (RNF-03): publicar los ítems con ensayo previo → `scripts/sdd/deploy.py`
- [x] T11 (RF-04, RNF-03): publicar el Data Agent con ensayo previo → `scripts/sdd/publish_agent.py`
- [x] T12 (RNF-03): comprobar el despliegue → `scripts/sdd/smoke_test.py`

## Fase 3 · Servidor MCP

- [x] T13 (RF-06): definir el contrato del gráfico → `src/mcp-server/schema/chart-spec.schema.json`
- [x] T14 (RF-05): exponer `ask_sales_chart` → `src/mcp-server/src/server.ts`
- [x] T15 (RF-07): validar la respuesta y degradar a texto → `src/mcp-server/src/chart-spec.ts`
- ~~T16: responder con datos preparados y etiquetados → `src/mcp-server/src/adapters/fixture.ts`~~
- ~~T17: comparar los totales de cada respuesta preparada con el CSV → `src/mcp-server/test/totals.test.ts`~~

## Fase 4 · Widget

- [x] T18 (RF-08, RNF-07): dibujar el gráfico interactivo → `src/widget/src/main.tsx`
- [x] T19 (RNF-07): registrar la librería de gráficos elegida → `docs/adr/0001-libreria-de-graficos.md`
- [x] T20 (RF-08, RNF-07): probar el widget en un navegador con un host de pruebas → `src/widget/test/host.html`

## Fase 5 · Conexión con Fabric

- [x] T21 (RNF-05): consultar el Data Agent con la identidad de la persona → `src/mcp-server/src/adapters/fabric.ts`

## Fase 6 · Experiencia y cierre

- [x] T22 (RF-09): definir el agente declarativo → `src/m365-agent/appPackage/declarativeAgent.json`
- [x] T23 (RNF-05): documentar identidad, permisos y riesgos → `docs/SECURITY.md`
- [x] T24 (RNF-04): escribir el guion de la demo y el plan B → `docs/demo/RUNBOOK.md`
- [x] T25 (RNF-04): separar lo probado en local de lo comprobado contra Fabric y Copilot → `README.md`
- [x] T26 (RNF-08): validar cada PR → `.github/workflows/validate.yml`
- ~~T27: abrir la demo simulada en GitHub Codespaces → `.devcontainer/devcontainer.json`~~

## Fase 7 · Alojamiento para la sesión

- [x] T28 (RNF-12): aceptar una dirección pública declarada → `src/mcp-server/src/http.ts`
- [x] T29 (RNF-12): empaquetar el servidor y el widget en una imagen → `Dockerfile`
- [x] T30 (RNF-12): publicar la imagen a mano → `.github/workflows/image.yml`
- [x] T31 (RNF-12): crear y borrar el servidor en Azure → `infra/container-app/main.tf`

## Fase 8 · Fabric real

- [x] T32 (RNF-11): crear y borrar la capacidad de Fabric → `infra/fabric-capacity/main.tf`
- [x] T33 (RF-04): pasar al inglés las instrucciones del Data Agent → `fabric-src/da_ventas.DataAgent/Files/Config/draft/stage_config.json`
- [x] T34 (RNF-01): dar rol de colaborador a personas concretas en un entorno → `infra/terraform/main.tf`

## Fase 9 · Gráfico con datos reales

- [x] T35 (RF-06): aceptar columnas con el nombre de su tabla delante, como las devuelve el agente real → `src/mcp-server/src/chart-spec.ts`
- [x] T36 (RNF-12): crear y borrar con Terraform la aplicación de Entra y el servidor en modo `fabric` → `infra/container-app/main.tf`
- [x] T37 (RNF-05): registrar en Copilot la configuración OAuth del agente → `src/m365-agent/m365agents.yml`

## Fase 10 · Solo la demo real

- [x] T38 (RNF-03): retirar el modo simulado: el servidor solo responde con el Data Agent real y sus tests usan Entra y Fabric en memoria → `src/mcp-server/test/cloud.ts`
- [x] T39 (RNF-06): comprobar que las cifras de la presentación salen del CSV → `tests/test_slides.py`

## Verificación contra un tenant real

Están hechas V01 a V03 y V06, y V04 y V09 en parte. V06 y V09 se hicieron con el servidor simulado, retirado el 19 de diciembre de 2026: se conservan como registro. Hasta que se haga el resto, la charla lo presenta como pendiente.

- [x] V01: `terraform apply` crea los dos workspaces. Hecho el 18 de diciembre de 2026, sobre la F2 de `infra/fabric-capacity`
- [x] V02: `deploy.py --environment test` publica los cuatro ítems y el agente apunta al modelo semántico del workspace de destino. Hecho el 18 de diciembre de 2026. El smoke test tuvo que buscar el agente con la API, porque `fab` 1.9.0 no admite su ruta
- [x] V03: `publish_agent.py --environment test` publica el agente y el endpoint MCP responde. Hecho el 18 de diciembre de 2026: la pregunta 1, en inglés, respondió en 20 s con las cifras del CSV, un bloque JSON y un CSV adjunto
- [ ] V04: registrar qué devuelve el endpoint a las seis preguntas y cuántas veces, de diez intentos por pregunta, cumple `ChartSpec` (P-01, P-02). En parte: el 19 de diciembre de 2026, con un intento por pregunta, el endpoint devolvió datos que cumplen el contrato en las preguntas 1 a 5 y se negó a la 6, en 3 a 26 s. En Copilot, con el servidor en modo `fabric` y la identidad de una persona, se vieron los gráficos de las preguntas 1 y 5 y la negativa de la 6. Faltan los diez intentos
- [ ] V05: con el modelo sobre una conexión de identidad fija (D-11), dos personas con roles distintos hacen la misma pregunta y cada una ve solo su región (P-03)
- [x] V06: el widget se ve y responde en Microsoft 365 Copilot en el navegador. Hecho el 17 de diciembre de 2026 con el adaptador `fixture` y sin autenticación; el detalle está [más abajo](#registro-de-v06)
- [ ] V07: comprobar qué muestra el agente declarativo al abrirlo desde Teams (P-04)
- [x] V08: repasar las fuentes de `docs/CAPABILITIES.md` antes de la sesión. Hecho el 17 de diciembre de 2026, antes de grabar: ningún estado ha cambiado y se añade Fabric IQ, que faltaba
- [ ] V09: `terraform apply` en `infra/container-app` crea el servidor, las seis preguntas responden desde Copilot y `terraform destroy` lo borra todo. Con el servidor simulado se hizo todo: creado el 17 de diciembre de 2026 y borrado con `terraform destroy` el 19. Falta repetirlo con el servidor real; el detalle está [más abajo](#registro-de-v09)

### Registro de V06

**Cómo se hizo:** 17 de diciembre de 2026, en un tenant de pruebas con licencia de Copilot, con Chrome y el tema oscuro. El servidor se ejecutó en GitHub Codespaces, con el puerto público, y el agente se cargó con Agents Toolkit 1.1.19 y `auth` en `None`.

| Comprobación | Resultado |
|---|---|
| Copilot descubre la herramienta y pide permiso para conectarse la primera vez | Sí |
| "Compara los ingresos de 2025 por región" | Columnas, con las mismas cifras que en local |
| Detalle al pasar el ratón y cambio a circular y a tabla | Funcionan |
| "Desglosa los ingresos de cada región por producto" | Columnas apiladas |
| Etiqueta "Datos simulados" | Visible en el gráfico. En la primera respuesta, también en el texto |
| Texto de Copilot | Añade su propio resumen, una tabla y una conclusión debajo del gráfico |
| Tiempo hasta ver el primer gráfico | Más de 20 segundos, sin medirlo con precisión |

**Qué no demuestra:** nada sobre Fabric, el Data Agent ni la identidad de la persona. Tampoco se probaron las otras cuatro preguntas de la demo, la leyenda, el tema claro ni Teams.

### Registro de V09

**Cómo se hizo:** 17 de diciembre de 2026. `terraform apply` creó el servidor en Spain Central en unos tres minutos, con la imagen publicada por el workflow `image`. El agente se actualizó con la nueva dirección y una persona hizo las seis preguntas en Microsoft 365 Copilot, en el mismo tenant que V06 y con `auth` en `None`.

| Comprobación | Resultado |
|---|---|
| Las seis preguntas, con un cliente MCP desde internet | Respuestas idénticas a las de local |
| Peticiones sin cifrar o con un origen ajeno | Redirigidas a https o rechazadas |
| Estado del servidor durante la prueba | Sin errores ni reinicios |
| Preguntas 1 a 5 en Copilot | Todas las cifras y conclusiones del texto coinciden con los datos. Copilot avisa de que son simulados |
| Gráficos en Copilot | Captura del de la pregunta 1. De los demás solo se guardó el texto |
| Pregunta 6 en Copilot | Dice que no hay previsiones y no da ninguna cifra, pero **se ofrece a hacer una estimación**, algo que no debía hacer |
| Pregunta 6, tras añadir una regla a sus instrucciones | Ya no ofrece la estimación y, si se le pide, se niega sin dar cifras. Pero llama "ventas reales" a las de 2025, que son sintéticas. Se añadió otra regla; falta repetir la prueba |
| `terraform destroy` | Hecho el 19 de diciembre de 2026, al retirar el modo simulado |

**Qué no demuestra:** nada sobre Fabric, el Data Agent ni la identidad de la persona. Tampoco se anotó cuánto tarda cada respuesta.
