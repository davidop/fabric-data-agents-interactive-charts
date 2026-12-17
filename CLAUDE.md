# Guía para agentes de código

Demo de una sesión: de una pregunta en lenguaje natural a un gráfico interactivo en Microsoft 365 Copilot, con un Fabric Data Agent. La fuente de verdad es `specs/001-graficos-conversacionales/`: si cambia el comportamiento, cambia antes la especificación.

## Comprobaciones

```bash
python scripts/sdd/validate_spec.py && python -m pytest -q
npm test --prefix src/mcp-server
npm test --prefix src/widget
terraform -chdir=infra/terraform test
terraform -chdir=infra/container-app test
```

## Reglas

- No llames a Fabric, Azure ni Microsoft 365 sin permiso. Todo tiene `--dry-run` o un servicio simulado.
- No escribas secretos, direcciones de entorno ni IDs de tenant o workspace.
- No presentes como comprobado algo simulado. En `tasks.md`, las tareas V solo se marcan tras probarlas en un tenant.
- La herramienta MCP recibe solo la pregunta. Los datos del gráfico nunca se corrigen ni se completan.
- El modo `fabric` usa siempre la identidad de la persona. No añadas una identidad compartida.
- Toda afirmación sobre un producto lleva estado, fuente oficial y fecha en `docs/CAPABILITIES.md`.
- Versiones exactas y lockfiles en Git. Textos y mensajes de commit en español.

`slides/` y el PowerPoint son dos archivos independientes: si cambias uno, cambia el otro.
