# ADR 0001 · Librería de gráficos del widget

**Estado:** aceptada · **Fecha:** 17 de diciembre de 2026 · **Requisitos:** RF-08, RNF-07

## Contexto

El widget se entrega a Copilot como un único HTML. No puede pedir nada a otros dominios y conviene que no necesite `eval`, porque el host puede prohibirlo. El plan (D-10) proponía usar `@microsoft/fabric-visuals` si se podía empaquetar así y, si no, ECharts.

## Decisión

Usamos **`@microsoft/fabric-visuals` 5.6.0**, con su componente `EmbeddableVegaVisual`, pensado para iframes con una política de seguridad estricta.

## Comparación

Las dos se empaquetaron en local con esbuild. Solo la primera se llegó a dibujar en el navegador; al cumplir los requisitos, no hizo falta seguir con ECharts.

| | `@microsoft/fabric-visuals` | ECharts 6.1.0 |
|---|---|---|
| Un solo HTML, sin red ni `eval` | Sí, comprobado | Se empaqueta; no comprobado en el navegador |
| JavaScript de la prueba | 2,9 MB (0,85 MB con gzip) | 0,6 MB (0,21 MB con gzip) |
| Aspecto de Fabric y Fluent | De serie | Hay que construirlo |
| Teclado dentro del gráfico | De serie | Hay que construirlo |
| Español | Incluido, con huecos | Por configurar |

La prueba de `fabric-visuals` incluye React; la de ECharts, solo la librería.

## Consecuencias

- **El widget pesa 3,4 MB** (1 MB con gzip). La documentación de Microsoft consultada no indica un límite. En la primera prueba en Copilot (V06) se vio bien, pero tardó más de 20 segundos en aparecer. Falta medir qué parte se debe al tamaño.
- El widget necesita React.
- Los colores son propios. La paleta clásica de Power BI no pasó nuestra comprobación de luminosidad; la elegida la pasa en los temas claro y oscuro, también con daltonismo.
- La leyenda es propia, para filtrar series con el teclado sin que las demás cambien de color.
- Las descripciones de los ejes llegaban en inglés al lector de pantalla. El widget las sustituye.
- Los importes parten siempre de cero. Los porcentajes en líneas no, para que se vean las diferencias.

## Cuándo revisarla

Si Copilot rechaza el tamaño o tarda demasiado en mostrar el widget, ECharts es la alternativa. El cambio afectaría a `src/widget/src/chart.ts` y al componente `Plot`.
