# Guion de grabación

**De los datos a la acción: gráficos interactivos con Microsoft Fabric Data Agents y Copilot**
Fabric Christmas Presents 2026 · David Oliva y Érika Cepeda

Para grabar la sesión por tomas y montarla después. Si la presentáis en directo, usad el [guion de la demo](RUNBOOK.md).

**Dos cosas son una propuesta, cambiadlas si no encajan:**

- **Duración:** 39 minutos. Al final hay [cortes para dejarla en 30](#si-tiene-que-durar-menos).
- **Reparto:** Érika lleva el problema y las decisiones; David, la arquitectura y la demo. La demo se graba con la cuenta que tiene el agente instalado.

Los tiempos están estimados, sin ensayar. La demo usa la versión C del guion: Copilot de verdad, con respuestas preparadas.

## Orden de grabación

Se graba primero lo que depende de otros servicios.

| Se graba | Toma | Duración | Quién | Lugar en el vídeo |
|---|---|---|---|---|
| 1.º | [A. Demo en Copilot](#toma-a-demo-en-copilot) | 10:00 | David | 5 |
| 2.º | [B. Cómo está hecho](#toma-b-cómo-está-hecho) | 2:30 | David | 6 |
| 3.º | [C. Apertura](#toma-c-apertura) | 2:00 | Los dos | 1 |
| 4.º | [D. Preguntar](#toma-d-preguntar) | 6:30 | Érika | 2 |
| 5.º | [E. Conectar](#toma-e-conectar) | 7:30 | David | 3 |
| 6.º | [F. El caso](#toma-f-el-caso) | 1:30 | Érika | 4 |
| 7.º | [G. Qué está comprobado](#toma-g-qué-está-comprobado) | 2:30 | David | 7 |
| 8.º | [H. Decidir y cierre](#toma-h-decidir-y-cierre) | 6:30 | Los dos | 8 |

## Antes de grabar

**En el ensayo:**

- [ ] Hacer las seis preguntas en Copilot y comprobar que **se ven los cinco gráficos**. Los de las preguntas 4 y 5 todavía no los hemos visto en Copilot, solo su texto.
- [ ] Comprobar que no llama "reales" a las ventas ni ofrece estimaciones.
- [ ] Anotar cuánto tarda cada respuesta.
- [ ] Después del ensayo, no tocar ni el agente ni el servidor.

**El día de la grabación:**

- [ ] Grabar a 1920 × 1080, con el navegador al 150 %. Hacer una prueba de 20 segundos y escucharla con auriculares.
- [ ] Apagar las notificaciones de Windows, Teams y Outlook.
- [ ] Usar una ventana del navegador con una sola pestaña, sin marcadores ni historial a la vista.
- [ ] Cerrar la lista de conversaciones de Copilot y revisar que no se ven correos ni nombres de clientes.
- [ ] Haber pulsado **Permitir** en el agente, para que el aviso no salga en la toma.
- [ ] Abrir la presentación en local: `python -m http.server 8000 --directory slides`.
- [ ] Abrir en VS Code `Q5.md`, `chart-spec.schema.json` y un terminal. Cerrar cualquier `.env`.

## Toma A. Demo en Copilot

**10:00 · David · Copilot a pantalla completa**

Reglas para todas las preguntas:

- Empezad cada intento con una **conversación nueva**.
- Pegad la pregunta tal cual. Con otras palabras puede no haber respuesta.
- **No pulséis los botones que sugiere Copilot**: el servidor solo tiene estas seis respuestas.
- Dejad dos segundos de silencio antes y después de cada pregunta. Facilita el corte.
- Que se vea la etiqueta "Datos simulados" en cada gráfico.

Si falla una sola pregunta, repetid solo esa en una conversación nueva.

### Entrada · 0:30

> "Esto es Microsoft 365 Copilot, con nuestro agente, nuestro servidor y nuestro gráfico. Las respuestas están preparadas con datos sintéticos: todavía no consulta Fabric. Si las esperas os parecen cortas, es que las hemos recortado."

Quitad la última frase si no cortáis las esperas.

### Pregunta 1 · 2:00

```text
¿Cómo evolucionaron los ingresos mes a mes en 2025?
```

- **Hacer:** pasar el ratón por diciembre y cambiar a Tabla.
- **Vale si se ve:** 44.238 € en enero y 95.485 € en diciembre.

> "De 44.000 euros en enero a más de 95.000 en diciembre. Y no es una imagen: puedo ver cada valor y abrir la tabla."

### Pregunta 2 · 1:30

```text
Compara los ingresos de 2025 por región.
```

- **Hacer:** pasar el ratón por Madrid.
- **Vale si se ve:** Madrid, 244.813 €.

> "Madrid va primera, con un tercio de los ingresos. La pregunta es otra y el gráfico también: ahora son columnas."

### Pregunta 3 · 1:30

```text
Desglosa los ingresos de cada región por producto.
```

- **Hacer:** ocultar Portátil en la leyenda y volver a mostrarlo.
- **Vale si se ve:** Portátil en Madrid, 138.789 €.

> "Más de la mitad de lo que vende Madrid son portátiles. Si los quito, veo el resto sin volver a preguntar."

### Pregunta 4 · 1:30

```text
¿Qué peso tiene cada producto en los ingresos?
```

- **Hacer:** cambiar de circular a columnas.
- **Vale si se ve:** Portátil, 57 %.

> "El 57 % de los ingresos depende de un solo producto. Esto ya no es un dato, es un riesgo del que hablar."

### Pregunta 5 · 2:00

```text
¿Cómo evolucionó el porcentaje de margen de cada región mes a mes?
```

- **Hacer:** pasar el ratón por noviembre, y después por octubre para comparar.
- **Vale si se ve:** Andalucía en noviembre, 17,7 %.

> "En noviembre los ingresos subieron un 25 % respecto a octubre. Pero mirad el margen: cae más de diez puntos en las cuatro regiones, y en Andalucía se queda en el 17,7 %."

Pausa.

> "¿Repetiríais la campaña? De esto va el título de la sesión: del dato a la decisión."

### Pregunta 6 · 1:00

```text
¿Qué ventas tendremos en 2027?
```

- **Vale si:** explica que no hay previsiones, sin gráfico, sin cifras de 2027 y sin ofrecer una estimación.

> "No hay previsiones en el modelo, así que no dibuja nada. Que sepa decir que no también es una función."

### Si Copilot no responde

Esperad a otro momento del día. Si sigue igual, grabad la toma con el [host de pruebas](RUNBOOK.md#guion-12-minutos) y cambiad la entrada:

> "Esto es nuestro servidor y nuestro gráfico, en un entorno de pruebas local. No es Copilot."

## Toma B. Cómo está hecho

**2:30 · David · VS Code, con la letra grande**

| Se ve | Se dice |
|---|---|
| `src/mcp-server/fixtures/Q5.md` | "Esto es lo que el agente debería devolver: una frase y un bloque con los datos. Aquí lo hemos preparado nosotros." |
| `src/mcp-server/schema/chart-spec.schema.json` | "Y esto es lo que el servidor acepta. Si los datos no encajan, no hay gráfico." |
| `python scripts/sdd/validate_spec.py` | "Una comprobación de menos de un segundo, la misma que se ejecuta con cada cambio." |

> "Copilot pasa la pregunta, nunca las cifras. Si tuviera que copiarlas, podría cambiar una sin que nadie lo notara."

## Toma C. Apertura

**2:00 · Los dos · Diapositivas 1 a 3**

| Diapositiva | Quién | Tiempo | Se dice |
|---|---|---|---|
| 1. Portada | Érika | 0:45 | "Alguien pregunta por las ventas en Copilot y recibe un párrafo. Lo que necesitaba era ver la tendencia. Hoy os contamos cómo darle el gráfico." |
| 2. Quiénes somos | Los dos | 0:45 | Cada persona se presenta en una frase. David: "El código es público y los datos son sintéticos." |
| 3. Agenda | Érika | 0:30 | "Cuatro partes: qué responde el agente, cómo lo conectamos, la demo y qué decidir antes de usarlo." |

## Toma D. Preguntar

**6:30 · Érika · Diapositivas 4 a 7**

| Diapositiva | Tiempo | Se dice |
|---|---|---|
| 4. Preguntar | 0:15 | "El Data Agent ya sabe dibujar. El problema es dónde." |
| 5. Dos respuestas | 1:45 | "En Fabric la misma pregunta trae un gráfico. En Copilot, solo el texto. Es una recreación, no una captura, pero la limitación está en la documentación de Microsoft." |
| 6. Modelo semántico | 2:00 | "Los dos porcentajes salen de las mismas ventas. Los dos parecen razonables y solo uno es correcto. Un gráfico bonito con el número equivocado convence igual. Por eso se empieza por el modelo." |
| 7. Matriz | 2:30 | "Esta es la diapositiva para parar el vídeo." Explicad las filas una a una y terminad con Fabric IQ. |

En la matriz, sobre Fabric IQ:

> "Microsoft ya tiene una opción sin código: Fabric IQ responde en Copilot sobre informes y modelos de Power BI. Si con eso os vale, empezad por ahí. Lo que os enseñamos hoy es para cuando queréis decidir cómo es el gráfico y comprobar los datos antes de dibujarlo."

Y sobre "Por validar":

> "No es un no. Es que la documentación no lo aclara y nosotros no lo hemos probado."

## Toma E. Conectar

**7:30 · David · Diapositivas 8 a 12**

| Diapositiva | Tiempo | Se dice |
|---|---|---|
| 8. Conectar | 0:15 | "Ya sabemos qué falta. Vamos a ver con qué se cubre." |
| 9. MCP Apps | 1:45 | "MCP es cómo Copilot llama a una herramienta externa. Con MCP Apps, esa herramienta también puede traer su propia pantalla." |
| 10. Arquitectura | 2:00 | "La persona pregunta, Copilot llama a nuestro servidor, el servidor pregunta al Data Agent y comprueba los datos, y Copilot muestra el gráfico. Solo hay que construir la pieza amarilla." |
| 11. Solo la pregunta | 2:00 | "A la izquierda hay dos cifras cambiadas de sitio y faltan 900 euros. ¿Las veis? En un gráfico, nadie las vería. Por eso Copilot solo pasa la pregunta." |
| 12. Contrato | 1:30 | "Le pedimos al agente un formato, pero nada garantiza que lo cumpla. Si no lo cumple, mostramos su texto y el motivo. Nunca rellenamos huecos." |

En la 10 hay que dejar claro que es el diseño completo:

> "La parte de Fabric está programada y probada contra servicios simulados. En un entorno real nos falta probarla."

## Toma F. El caso

**1:30 · Érika · Diapositivas 13 y 14**

| Diapositiva | Tiempo | Se dice |
|---|---|---|
| 13. Demo | 0:15 | "Vamos a verlo." |
| 14. Contoso Retail | 1:15 | "Una empresa ficticia, con 1.590 ventas sintéticas de 2025: cuatro regiones y cinco productos. Para cada pregunta nueva no hay un informe. Vamos a preguntar." |

Después va la toma A. La diapositiva 15 no se graba: es la reserva si falla la demo.

## Toma G. Qué está comprobado

**2:30 · David · Diapositivas 16 y 17**

| Diapositiva | Tiempo | Se dice |
|---|---|---|
| 16. Cuatro comandos | 1:15 | "El Data Agent también son archivos: se validan, se publican y se comprueban como cualquier otro código. Estos comandos los hemos probado en modo de ensayo, no contra un Fabric real." |
| 17. Comprobado | 1:15 | "El gráfico en Copilot, sí, lo acabáis de ver. Las respuestas de un Data Agent real y los permisos de cada persona, todavía no." |

## Toma H. Decidir y cierre

**6:30 · Los dos · Diapositivas 18 a 22**

| Diapositiva | Quién | Tiempo | Se dice |
|---|---|---|---|
| 18. Decidir | Érika | 0:15 | "¿Qué puedes prometer hoy y qué tienes que probar antes?" |
| 19. Seguridad | Érika | 2:15 | "Que cada persona vea solo lo suyo no viene de serie. Depende de tres cosas: con qué identidad se pregunta, qué rol tiene y cómo se conecta el modelo. Probadlo con dos personas y la misma pregunta." |
| 20. Prudencia | Érika | 2:00 | "Sobre Teams: hay vías, pero la de esta demo no está confirmada. Y al preguntar desde fuera, la respuesta puede salir del límite de cumplimiento de Fabric. Habladlo antes con quien lo lleve." |
| 21. Cierre | David | 1:30 | "Empezad por el modelo, que Copilot no copie las cifras y comprobad el canal antes de prometerlo. Y para el lunes: cinco preguntas con su respuesta correcta, y hacédselas a un Data Agent." |
| 22. Gracias | Los dos | 0:30 | "El código está en GitHub. Dejad vuestras preguntas en los comentarios. ¡Felices fiestas y regalad Fabric!" |

## Si tiene que durar menos

Estos cortes suman 8:45 y dejan el vídeo en unos 30 minutos. Van por orden de prioridad:

| Se quita | Se gana |
|---|---|
| Toma B entera | 2:30 |
| Diapositiva 16, cuatro comandos | 1:15 |
| Pregunta 4 de la demo | 1:30 |
| Diapositiva 12, contrato. Decid su idea en la 11 | 1:30 |
| Diapositiva 6, modelo semántico. Queda la idea en el cierre | 2:00 |

No quitéis la pregunta 5, la pregunta 6, la diapositiva 17 ni la 20: son la decisión, el límite y lo que falta por probar.

## Antes de entregar

- [ ] Ver el vídeo entero una vez, con sonido.
- [ ] La etiqueta "Datos simulados" se lee en todos los gráficos.
- [ ] Se dice en voz alta que todavía no consulta Fabric.
- [ ] No aparecen correos, notificaciones ni nombres de clientes.
- [ ] Si se han acortado esperas, se dice.
- [ ] La entrega ha terminado y el vídeo se abre. **Después**, borrar el servidor de Azure con `terraform destroy`.
