# Presentación en HTML

Versión web de la [presentación en PowerPoint](../assets/presentation/De_los_datos_a_la_accion_Fabric_Christmas_Presents_2026.pptx): las mismas 22 diapositivas, con el diseño de Érika y las mismas notas del orador. Se publica en <https://davidop.github.io/fabric-data-agents-interactive-charts/> con el workflow [`pages`](../.github/workflows/pages.yml).

No hay compilación ni dependencias que instalar, y funciona sin conexión:

```bash
python -m http.server 8000 --directory slides
```

| Tecla | Acción |
|---|---|
| `→` / `←` | Paso siguiente o anterior |
| `S` | Vista del orador, con las notas |
| `O` | Todas las diapositivas |
| `F` | Pantalla completa |

Para guardar un PDF, abre la página con `?print-pdf` e imprime desde Chrome o Edge.

## El gráfico interactivo

La diapositiva 15, [`#/pregunta`](https://davidop.github.io/fabric-data-agents-interactive-charts/#/pregunta), es una maqueta del widget con las seis preguntas de la demo. Dibuja las cifras calculadas a partir de las ventas sintéticas y no llama a ningún agente: lleva la etiqueta "Datos del CSV" y sirve para comprobar que lo que dibuja el Data Agent real coincide con el CSV.

Sus datos salen de `data/raw/sales.csv`. Si regeneras el CSV, actualízalos:

```bash
python scripts/data/export_slides_data.py
```

Los textos de las respuestas están escritos a mano en `chart.js`, así que revísalos si cambian las cifras.

## Cómo está hecha

- `index.html`: el contenido y las notas del orador, que son las mismas que las del PowerPoint.
- `styles.css`: el diseño de la presentación de Érika. Respeta la preferencia de movimiento reducido del sistema.
- `deck.js`: el pie de cada diapositiva, la nieve de la portada y el cierre, y el arranque de reveal.js.
- `chart.js` y `data.js`: el gráfico interactivo de la diapositiva 15 y sus datos.
- `margin.js`: el gráfico pequeño de la diapositiva 7, con los mismos datos.
- `assets/`: retratos, ilustraciones e iconos sacados del PowerPoint.
- `vendor/reveal/`: [reveal.js](https://revealjs.com) 5.2.1, licencia MIT.
- `fonts/`: Atkinson Hyperlegible, licencia OFL. Gabarito la usa el laboratorio de Érika.

El PowerPoint y el HTML son dos archivos independientes: si cambias el texto o las notas de uno, cambia también el otro.
