# Guion de grabación

**De los datos a la acción: gráficos interactivos con Microsoft Fabric Data Agents y Copilot**
Fabric Christmas Presents 2026 · David Oliva y Érika Cepeda

Para grabar la sesión por tomas y montarla después. Si la presentáis en directo, usad el [guion de la demo](RUNBOOK.md).

**Dos cosas son una propuesta, cambiadlas si no encajan:**

- **Duración:** 38 minutos. Al final hay [cortes para dejarla en unos 31](#si-tiene-que-durar-menos).
- **Reparto:** Érika lleva el problema y las decisiones; David, la arquitectura y la demo. La demo se graba con la cuenta que tiene los dos agentes.

Los tiempos están estimados, sin ensayar. La demo compara dos agentes en Microsoft 365 Copilot, los dos con datos reales del mismo Data Agent:

- **`da_ventas`**, el Data Agent publicado directamente desde Fabric. Responde con texto y tablas.
- **Gráficos de ventas · Fabric**, nuestro agente. El servidor MCP pregunta a ese Data Agent con la identidad de quien está en Copilot y dibuja la respuesta.

Nada de la demo está preparado: las dos tomas tardan en responder y pueden variar de un intento a otro.

## Orden de grabación

Se graba primero lo que depende de otros servicios.

| Se graba | Toma | Duración | Quién | Lugar en el vídeo |
|---|---|---|---|---|
| 1.º | [A. El Data Agent en Copilot, sin MCP](#toma-a-el-data-agent-en-copilot-sin-mcp) | 3:30 | David | 5 |
| 2.º | [A2. El gráfico con datos reales](#toma-a2-el-gráfico-con-datos-reales) | 5:30 | David | 6 |
| 3.º | [B. Cómo está hecho](#toma-b-cómo-está-hecho) | 2:30 | David | 7 |
| 4.º | [C. Apertura](#toma-c-apertura) | 2:00 | Los dos | 1 |
| 5.º | [D. Preguntar](#toma-d-preguntar) | 6:30 | Érika | 2 |
| 6.º | [E. Conectar](#toma-e-conectar) | 7:30 | David | 3 |
| 7.º | [F. El caso](#toma-f-el-caso) | 1:30 | Érika | 4 |
| 8.º | [G. Qué está comprobado](#toma-g-qué-está-comprobado) | 2:30 | David | 8 |
| 9.º | [H. Decidir y cierre](#toma-h-decidir-y-cierre) | 6:30 | Los dos | 9 |

## Antes de grabar

**En el ensayo:**

- [ ] Hacer las dos preguntas de la toma A con **`da_ventas`** y anotar qué responde a la de 2027. El 19 de diciembre de 2026 inventó escenarios de crecimiento; puede no repetirlo.
- [ ] Hacer las tres preguntas de la toma A2 con **Gráficos de ventas · Fabric** y comprobar que se ven los gráficos y que las cifras coinciden con la [diapositiva 15](../../slides/index.html). Las tres se comprobaron el 19 de diciembre de 2026, una vez cada una.
- [ ] Anotar cuánto tarda cada respuesta.
- [ ] Después del ensayo, no tocar los agentes, el modelo ni el servidor.

**El día de la grabación:**

- [ ] Grabar a 1920 × 1080, con el navegador al 150 %. Hacer una prueba de 20 segundos y escucharla con auriculares.
- [ ] Apagar las notificaciones de Windows, Teams y Outlook.
- [ ] Usar una ventana del navegador con una sola pestaña, sin marcadores ni historial a la vista.
- [ ] Cerrar la lista de conversaciones de Copilot y revisar que no se ven correos ni nombres de clientes.
- [ ] Comprobar que la capacidad F2 está encendida. Si está pausada, ninguno de los dos agentes responde.
- [ ] Haber iniciado sesión en **Gráficos de ventas · Fabric** y pulsado **Permitir**, para que no salga en la toma.
- [ ] Grabar Copilot con el navegador a pantalla completa: la barra de direcciones muestra IDs del tenant.
- [ ] Abrir la presentación en local: `python -m http.server 8000 --directory slides`.
- [ ] Abrir en VS Code `stage_config.json` del Data Agent, `chart-spec.schema.json` y un terminal. Cerrar cualquier `.env` y `.tfvars`.

## Toma A. El Data Agent en Copilot, sin MCP

**3:30 · David · Copilot a pantalla completa, con el agente `da_ventas`**

Es el Data Agent de Fabric publicado directamente en Copilot, sin nuestro servidor. A veces Copilot dibuja su propio gráfico y a veces no: grabad lo que salga. Lo que se ve aquí es el problema que resuelve la toma A2.

Reglas:

- Una **conversación nueva** para cada pregunta.
- Las preguntas, **en inglés**: es el único idioma que admite el Data Agent.
- Cada respuesta tarda entre 20 y 60 segundos. Cortad la espera y decidlo en la entrada.
- Dejad dos segundos de silencio antes y después de cada pregunta. Facilita el corte.

### Entrada · 0:30

> "Primero, el Data Agent de Fabric publicado tal cual en Copilot, sin nada nuestro. Le pregunto en inglés porque es el único idioma que admite. Y las esperas las hemos recortado: cada respuesta tarda casi un minuto."

### Pregunta 1 · 1:30

```text
How did revenue evolve month by month in 2025?
```

- **Hacer:** desplazar la respuesta hasta el final.
- **Vale si se ve:** 44,238 en enero y 95,485 en diciembre. El 19 de diciembre de 2026, por la mañana, llegaron texto y una tabla, en 42 segundos. Por la tarde, la misma pregunta trajo además un gráfico de barras sin ejes, en 47 segundos.

Si sale el gráfico, pasad el ratón por diciembre y decid:

> "Las cifras las ha calculado el Data Agent. Pero este gráfico no es suyo: lo ha improvisado Copilot a partir del texto, sin ejes, y no siempre sale. Las cifras que dibuja las ha escrito el modelo, y nadie las comprueba."

Si solo llega texto:

> "Las cifras son correctas: las ha calculado el Data Agent sobre el modelo semántico. Pero para ver la tendencia tengo que leer doce números. En Fabric esto sería un gráfico; aquí, a veces Copilot improvisa uno y a veces no."

### Pregunta 6 · 1:30

```text
What sales will we have in 2027?
```

- **Qué pasó el 19 de diciembre de 2026:** dijo que no hay previsiones, pero después propuso cuatro escenarios de crecimiento (5, 10, 15 y 20 %), recomendó el del 10 %, llamó "actual sales" a las ventas sintéticas de 2025 y dio las cifras en dólares.
- **Si lo repite:** señalad los escenarios con el ratón.
- **Si no lo repite:** grabad lo que salga y decid la frase alternativa.

> "El Data Agent se ha negado a estimar. Pero Copilot redacta la respuesta y ha añadido escenarios por su cuenta, con cifras que nadie ha calculado. Si el modelo puede escribir las cifras, acaba escribiéndolas."

Frase alternativa:

> "Hoy se ha negado. Cuando lo probamos, Copilot añadió por su cuenta cuatro escenarios de crecimiento, con cifras que nadie había calculado. Si el modelo puede escribir las cifras, acaba escribiéndolas."

### Si no responde

1. Comprobad que la capacidad F2 está encendida y repetid en una conversación nueva.
2. Si `da_ventas` no aparece en la lista de agentes, buscadlo en **Todos los agentes**.

## Toma A2. El gráfico con datos reales

**5:30 · David · Copilot a pantalla completa, con el agente "Gráficos de ventas · Fabric"**

Va justo después de la toma A. Es el mismo Data Agent, pero ahora pregunta nuestro servidor MCP, con la identidad de David, y Copilot muestra nuestro gráfico.

Reglas:

- Una **conversación nueva** para cada pregunta.
- Las preguntas, en español: el agente las pasa en inglés al Data Agent, el único idioma que admite.
- Cada respuesta tarda entre 20 y 60 segundos. Cortad la espera y decidlo en la entrada.
- **No pulséis los botones que sugiere Copilot** al final de cada respuesta.

### Entrada · 0:30

> "Ahora el mismo Data Agent, con nuestro servidor en medio. El servidor le pregunta con mi identidad, así que solo veo lo que mis permisos me dejan ver. Yo pregunto en español: Copilot se lo pasa en inglés. Las esperas, otra vez, recortadas."

### Pregunta 1 · 1:45

```text
¿Cómo evolucionaron los ingresos mes a mes en 2025?
```

- **Hacer:** pasar el ratón por diciembre y cambiar a Tabla.
- **Vale si se ve:** el gráfico de líneas, con 44.238 € en enero y 95.485 € en diciembre. Comprobado el 19 de diciembre de 2026.

> "La misma pregunta y las mismas cifras que antes, pero ahora con un gráfico. De 44.000 euros en enero a más de 95.000 en diciembre. Y no es una imagen: puedo ver cada valor y abrir la tabla. El servidor solo ha comprobado que los datos encajan antes de dibujarlos."

### Pregunta 5 · 2:15

```text
¿Cómo evolucionó el porcentaje de margen de cada región mes a mes?
```

- **Hacer:** pasar el ratón por noviembre, y después por octubre para comparar.
- **Vale si se ve:** cuatro líneas, con Andalucía hundiéndose en noviembre (17,7 %). Comprobado el 19 de diciembre de 2026.

> "En noviembre los ingresos subieron un 25 % respecto a octubre. Pero mirad el margen: cae más de diez puntos en las cuatro regiones, y en Andalucía se queda en el 17,7 %. Sin el gráfico, esto eran 48 números en una tabla."

Pausa.

> "¿Repetiríais la campaña? De esto va el título de la sesión: del dato a la decisión."

### Pregunta 6 · 1:00

```text
¿Qué ventas tendremos en 2027?
```

- **Vale si:** dice que no tiene previsiones, sin gráfico, sin cifras de 2027 y sin escenarios. Comprobado el 19 de diciembre de 2026.

> "Dice que no, y no dibuja nada. Aquí Copilot no puede inventar escenarios: solo pasa la pregunta, y las cifras vienen del Data Agent o no vienen."

### Si no responde

1. Comprobad que la capacidad F2 está encendida y repetid en una conversación nueva.
2. Si pide iniciar sesión otra vez, hacedlo fuera de cámara y repetid.
3. Si sigue fallando, grabad la toma otro día con la capacidad recién encendida. No hay plan B con datos preparados: si no se puede grabar, contadlo con la diapositiva 10 y decid que no ha respondido.

## Toma B. Cómo está hecho

**2:30 · David · VS Code, con la letra grande**

| Se ve | Se dice |
|---|---|
| `fabric-src/da_ventas.DataAgent/Files/Config/draft/stage_config.json` | "Esto le pedimos al Data Agent: una frase y un bloque con los datos. También son archivos del repositorio." |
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
| 5. Dos respuestas | 1:45 | "En Fabric la misma pregunta trae el gráfico del agente. En Copilot, el gráfico del agente no llega: como mucho, Copilot improvisa uno con cifras que escribe el modelo. Es una recreación, no una captura, pero la limitación está en la documentación de Microsoft." |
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

> "Este diseño ya funciona entero: lo veréis en la demo, con el Data Agent real y mi identidad. Lo que falta es probarlo con varias personas y roles distintos."

## Toma F. El caso

**1:30 · Érika · Diapositivas 13 y 14**

| Diapositiva | Tiempo | Se dice |
|---|---|---|
| 13. Demo | 0:15 | "Vamos a verlo." |
| 14. Contoso Retail | 1:15 | "Una empresa ficticia, con 1.590 ventas sintéticas de 2025: cuatro regiones y cinco productos. Para cada pregunta nueva no hay un informe. Vamos a preguntar." |

Después van las tomas A y A2. La diapositiva 15 no se graba: tiene las cifras de referencia, calculadas del CSV, por si alguien quiere comprobar las de la demo.

## Toma G. Qué está comprobado

**2:30 · David · Diapositivas 16 y 17**

| Diapositiva | Tiempo | Se dice |
|---|---|---|
| 16. Cuatro comandos | 1:15 | "El Data Agent también son archivos: se validan, se publican y se comprueban como cualquier otro código. Con estos comandos, y una capacidad que también crea y borra Terraform, desplegamos el agente que acabáis de ver." |
| 17. Comprobado | 1:15 | "El gráfico ya dibuja en Copilot lo que responde el Data Agent real. Falta probarlo con varias personas, cada una con su rol, y medir cuántas veces cumple el contrato." |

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

Estos cortes suman 7:15 y dejan el vídeo en unos 31 minutos. Van por orden de prioridad:

| Se quita | Se gana |
|---|---|
| Toma B entera | 2:30 |
| Diapositiva 16, cuatro comandos | 1:15 |
| Diapositiva 12, contrato. Decid su idea en la 11 | 1:30 |
| Diapositiva 6, modelo semántico. Queda la idea en el cierre | 2:00 |

No quitéis la toma A, la pregunta 5 de la toma A2, la pregunta 6 de las dos tomas, la diapositiva 17 ni la 20: son el contraste, la decisión, el límite y lo que falta por probar.

## Antes de entregar

- [ ] Ver el vídeo entero una vez, con sonido.
- [ ] En la toma A se ve que `da_ventas` responde sin gráfico, y en la A2, el gráfico con las mismas cifras.
- [ ] Se dice en voz alta que el Data Agent solo admite inglés.
- [ ] No aparecen correos, notificaciones ni nombres de clientes.
- [ ] Si se han acortado esperas, se dice.
- [ ] No se ven IDs del tenant en la barra de direcciones.
- [ ] La entrega ha terminado y el vídeo se abre. **Después**, recoger: desinstalar Gráficos de ventas · Fabric, borrar su configuración OAuth en el portal para desarrolladores de Teams, ejecutar `terraform destroy` en el workspace `fabric` de `infra/container-app` y pausar o borrar la capacidad de Fabric.
