# Guion de grabación

**De los datos a la acción: gráficos interactivos con Microsoft Fabric Data Agents y Copilot**
Fabric Christmas Presents 2026 · David Oliva y Érika Cepeda

Para grabar la sesión por tomas y montarla después. Si la presentáis en directo, usad el [guion de la demo](RUNBOOK.md).

Sigue la [presentación](../../assets/presentation/De_los_datos_a_la_accion_Fabric_Christmas_Presents_2026.pptx) de 22 diapositivas, que es también la [versión web](../../slides/index.html). **Los diálogos completos están en las notas de cada diapositiva**, con quién habla, el minuto, qué se ve y las fuentes. Este guion solo ordena las tomas y detalla las demos.

- **Duración:** 45 minutos, los de las notas. Al final hay [cortes para dejarla en unos 36](#si-tiene-que-durar-menos).
- **Reparto:** el de las notas. David lleva Fabric y el modelo; Érika, Copilot y la experiencia en el chat.

Los tiempos de las demos están estimados, sin ensayar. La demo compara dos agentes en Microsoft 365 Copilot, con los datos reales del mismo Data Agent:

- **`da_ventas`**, el Data Agent publicado directamente desde Fabric. Responde con texto y tablas, y a veces Copilot improvisa un gráfico.
- **Gráficos de ventas · Fabric**, nuestro agente. El servidor MCP pregunta a ese Data Agent con la identidad de quien está en Copilot y dibuja la respuesta.

Nada de la demo está preparado: las respuestas tardan y pueden variar de un intento a otro.

## Orden de grabación

Se graba primero lo que depende de otros servicios. Las tomas de demo se montan dentro de su diapositiva.

| Se graba | Toma | Duración | Diapositivas | Minuto en el vídeo |
|---|---|---|---|---|
| 1.º | [A1. El Data Agent en Fabric](#toma-a1-el-data-agent-en-fabric) | 3:00 | 7 | 10:00 |
| 2.º | [A. El Data Agent en Copilot, sin MCP](#toma-a-el-data-agent-en-copilot-sin-mcp) | 3:00 | 7 | 13:00 |
| 3.º | [A2. El gráfico con datos reales](#toma-a2-el-gráfico-con-datos-reales) | 4:00 | 15 | 30:00 |
| 4.º | [B. Apertura](#toma-b-apertura) | 3:00 | 1 a 3 | 0:00 |
| 5.º | [C. Fabric Data Agent](#toma-c-fabric-data-agent) | 11:00 | 4 a 6 y 8 | 3:00 |
| 6.º | [D. MCP y MCP Apps](#toma-d-mcp-y-mcp-apps) | 9:00 | 9 a 13 | 20:00 |
| 7.º | [E. Demo en Copilot](#toma-e-demo-en-copilot) | 5:00 | 14, 16 y 17 | 29:00 |
| 8.º | [F. Seguridad y cierre](#toma-f-seguridad-y-cierre) | 7:00 | 18 a 22 | 38:00 |

## Antes de grabar

**En el ensayo:**

- [ ] Hacer la pregunta 5 en Fabric, con `da_ventas`, y anotar si aparece el gráfico nativo. Todavía no lo hemos probado en el portal.
- [ ] Hacer las dos preguntas de la toma A con **`da_ventas`** en Copilot y anotar qué responde a la de 2027. El 19 de diciembre de 2026 inventó escenarios de crecimiento; puede no repetirlo.
- [ ] Hacer las preguntas de la toma A2 con **Gráficos de ventas · Fabric** y comprobar que se ven los gráficos y que las cifras coinciden con las de las diapositivas 5 y 16. Se comprobaron el 19 de diciembre de 2026, una vez cada una.
- [ ] Anotar cuánto tarda cada respuesta.
- [ ] Después del ensayo, no tocar los agentes, el modelo ni el servidor.

**El día de la grabación:**

- [ ] Grabar a 1920 × 1080, con el navegador al 150 %. Hacer una prueba de 20 segundos y escucharla con auriculares.
- [ ] Apagar las notificaciones de Windows, Teams y Outlook.
- [ ] Usar una ventana del navegador con una sola pestaña, sin marcadores ni historial a la vista.
- [ ] Cerrar la lista de conversaciones de Copilot y revisar que no se ven correos ni nombres de clientes.
- [ ] Comprobar que la capacidad F2 está encendida. Si está pausada, ninguno de los dos agentes responde.
- [ ] Haber iniciado sesión en **Gráficos de ventas · Fabric** y pulsado **Permitir**, para que no salga en la toma.
- [ ] Grabar Copilot y Fabric con el navegador a pantalla completa: la barra de direcciones muestra IDs del tenant.
- [ ] Abrir la presentación en local: `python -m http.server 8000 --directory slides`. Con la tecla `S` se ven las notas.
- [ ] Abrir en VS Code `stage_config.json` del Data Agent y `chart-spec.schema.json`, para la diapositiva 13. Cerrar cualquier `.env` y `.tfvars`.

## Toma A1. El Data Agent en Fabric

**3:00 · David · Fabric a pantalla completa, con `da_ventas` · diapositiva 7**

Es la primera mitad de la diapositiva 7: la pregunta del margen en el sitio donde vive el agente.

```text
How did each region's margin percentage evolve month by month?
```

- **Hacer:** enseñar el origen del agente, el resumen y la tabla de la respuesta. No prometáis una imagen: con nuestras instrucciones, que piden el bloque JSON para el servidor, Fabric no dibuja el gráfico.
- **Vale si se ve:** noviembre por debajo en las cuatro regiones, con Andalucía en el 17,7 %. Probado en el portal el 19 de diciembre, en unos 20 segundos: resumen en inglés, el bloque JSON y la tabla, sin gráfico, con el entorno Estándar y con el preliminar.
- **Se puede decir:** «En Fabric las cifras llegan con su tabla. Lo que pasa en Copilot es lo que vemos ahora».
- **Se dice:** el guion de David en las notas de la diapositiva 7.

## Toma A. El Data Agent en Copilot, sin MCP

**3:00 · Érika · Copilot a pantalla completa, con `da_ventas` · diapositiva 7**

La segunda mitad de la diapositiva 7: la misma pregunta desde Copilot, sin nuestro servidor. Grabadla con la cuenta que tenga el agente.

Reglas:

- Una **conversación nueva** para cada pregunta.
- Las preguntas, **en inglés**: es el único idioma que admite el Data Agent.
- Cada respuesta tarda entre 20 y 60 segundos. Cortad la espera y decidlo.
- Dejad dos segundos de silencio antes y después de cada pregunta. Facilita el corte.

### Pregunta 5 · 1:45

```text
How did each region's margin percentage evolve month by month?
```

- **Vale si se ve:** las cifras del margen, en texto y tabla. El 19 de diciembre de 2026 llegó una tabla de 12 meses por 4 regiones, sin gráfico, en 58 segundos.
- **Si Copilot dibuja un gráfico:** pasad el ratón por noviembre y decid quién lo ha dibujado.

> "Las cifras las ha calculado el Data Agent. Si aparece un gráfico, no es suyo: lo improvisa Copilot a partir del texto, y las cifras que dibuja las ha escrito el modelo. Nadie las comprueba."

Para enseñar el gráfico improvisado, la pregunta 1 (`How did revenue evolve month by month in 2025?`) es más segura: el 19 de diciembre de 2026 por la tarde trajo un gráfico de barras sin ejes; por la mañana, solo texto.

### Pregunta 6 · 1:15

```text
What sales will we have in 2027?
```

- **Qué pasó el 19 de diciembre de 2026:** dijo que no hay previsiones, pero después propuso cuatro escenarios de crecimiento (5, 10, 15 y 20 %), recomendó el del 10 %, llamó "actual sales" a las ventas sintéticas de 2025 y dio las cifras en dólares.
- **Si lo repite:** señalad los escenarios con el ratón.

> "El Data Agent se ha negado a estimar. Pero Copilot redacta la respuesta y ha añadido escenarios por su cuenta, con cifras que nadie ha calculado. Si el modelo puede escribir las cifras, acaba escribiéndolas."

Si no lo repite:

> "Hoy se ha negado. Cuando lo probamos, Copilot añadió por su cuenta cuatro escenarios de crecimiento, con cifras que nadie había calculado."

### Si no responde

1. Comprobad que la capacidad F2 está encendida y repetid en una conversación nueva.
2. Si `da_ventas` no aparece en la lista de agentes, buscadlo en **Todos los agentes**.

## Toma A2. El gráfico con datos reales

**4:00 · Érika · Copilot a pantalla completa, con "Gráficos de ventas · Fabric" · diapositiva 15**

Es la demo de la diapositiva 15. El mismo Data Agent, pero ahora pregunta nuestro servidor MCP, con la identidad de quien está en Copilot, y Copilot muestra nuestro gráfico. Las notas de la diapositiva 15 tienen el guion minuto a minuto.

Reglas:

- Una **conversación nueva** para cada pregunta.
- Las preguntas, en español: el agente las pasa en inglés al Data Agent.
- Cada respuesta tarda entre 20 y 60 segundos. Cortad la espera y decidlo.
- **No pulséis los botones que sugiere Copilot** al final de cada respuesta.

### Pregunta 5 · 2:30

```text
¿Cómo evolucionó el porcentaje de margen de cada región mes a mes?
```

- **Hacer:** pasar el ratón por noviembre, cambiar a Tabla y leer octubre y noviembre, y volver a Líneas.
- **Vale si se ve:** cuatro líneas, con Andalucía hundiéndose en noviembre (17,7 %) y Cataluña del 34,4 % al 20,2 %. Comprobado el 19 de diciembre de 2026.
- **Ocultar Andalucía:** solo lo comprobamos en Teams web, con respuestas preparadas. Si la leyenda no responde en Copilot web, no lo forcéis.

### Pregunta 6 · 0:45

```text
¿Qué ventas tendremos en 2027?
```

- **Vale si:** dice que no tiene previsiones, sin gráfico, sin cifras de 2027 y sin escenarios. Comprobado el 19 de diciembre de 2026.

> "Dice que no, y no dibuja nada. Aquí Copilot no puede inventar escenarios: solo pasa la pregunta, y las cifras vienen del Data Agent o no vienen."

### Pregunta 1, opcional · 0:45

```text
¿Cómo evolucionaron los ingresos mes a mes en 2025?
```

- **Vale si se ve:** el gráfico de líneas, con 44.238 € en enero y 95.485 € en diciembre: la cifra de la diapositiva 12. Comprobado el 19 de diciembre de 2026.

### Si no responde

1. Comprobad que la capacidad F2 está encendida y repetid en una conversación nueva.
2. Si pide iniciar sesión otra vez, hacedlo fuera de cámara y repetid.
3. Si sigue fallando, grabad la toma otro día con la capacidad recién encendida. Si no se puede, usad la maqueta de la diapositiva 15 y llamadla maqueta: dibuja las cifras del CSV, no la respuesta del agente.

## Tomas de las diapositivas

El texto que se dice está en las notas de cada diapositiva. Aquí van el orden, quién habla y lo que hay que vigilar.

### Toma B. Apertura

**3:00 · Diapositivas 1 a 3**

| Diapositiva | Quién | Minuto | Vigilad |
|---|---|---|---|
| 1. Portada | Érika y David | 0:00 | Un segundo de silencio después de «abre Copilot» |
| 2. ¿Quién ha pedido un gráfico por Navidad? | Los dos | 1:00 | Decid que la demo consulta el Data Agent real con datos ficticios |
| 3. «Noviembre ha ido regular» | Érika | 2:00 | Dejad que se lea la pregunta |

### Toma C. Fabric Data Agent

**11:00 · Diapositivas 4 a 6 y 8.** La 7 son las tomas A1 y A.

| Diapositiva | Quién | Minuto | Vigilad |
|---|---|---|---|
| 4. Empecemos por el margen | David | 3:00 | Leed la pregunta sin añadir filtros |
| 5. ¿De dónde salen las cifras? | David | 4:00 | Si podéis, abrid el origen del Data Agent en Fabric |
| 6. ¿Qué entiende el agente por margen? | David y Érika | 6:30 | 32,5 % frente a 40,9 %: enseñad la medida si es posible |
| 7. David, ¿y si te lo pido desde Copilot? | David y Érika | 10:00 | Tomas A1 y A |
| 8. ¿Quién lo ha dibujado? | Érika | 16:00 | La fila amarilla es el widget con respuestas preparadas en Teams web; la última, el Data Agent real en Copilot web |

### Toma D. MCP y MCP Apps

**9:00 · Diapositivas 9 a 13**

| Diapositiva | Quién | Minuto | Vigilad |
|---|---|---|---|
| 9. ¿Abrimos el regalo? | Érika y David | 20:00 | |
| 10. ¿Qué lleva la caja? | David | 21:00 | Señalad `question` y `resourceUri` |
| 11. Cómo se conecta Copilot | David | 23:00 | La identidad está probada con una persona; con varios roles, pendiente |
| 12. ¿Quién se ha llevado 900 euros? | David | 25:30 | Es un fallo inventado para explicar el diseño |
| 13. ¿Puede colarse un dato equivocado? | David y Érika | 27:00 | Abrid `stage_config.json` y `chart-spec.schema.json` |

### Toma E. Demo en Copilot

**5:00 · Diapositivas 14, 16 y 17.** La 15 es la toma A2.

| Diapositiva | Quién | Minuto | Vigilad |
|---|---|---|---|
| 14. Una llamada antes de Navidad | Érika | 29:00 | Que el público elija: margen más bajo o mayor caída |
| 15. ¿Por qué quiero ver también la tabla? | Érika | 30:00 | Toma A2 |
| 16. ¿A qué región llamo primero? | Érika y David | 34:00 | Andalucía 17,7 %; Cataluña, 14,2 puntos |
| 17. ¿Hasta dónde llega nuestra prueba? | Érika | 36:00 | Estado a 19 de diciembre de 2026: una persona y un intento por pregunta |

### Toma F. Seguridad y cierre

**7:00 · Diapositivas 18 a 22**

| Diapositiva | Quién | Minuto | Vigilad |
|---|---|---|---|
| 18. Un momento, David… | Érika | 38:00 | Es una hipótesis para explicar permisos |
| 19. Ocultar una línea no protege los datos | David | 38:45 | La prueba con dos cuentas sigue pendiente (V05). David es administrador del workspace y Érika colaboradora, así que la seguridad por filas no se aplica a ninguno. Hace falta una cuenta de lectura con un rol de región |
| 20. ¿Lo pondrías mañana en tu empresa? | Érika | 40:30 | El Data Agent real solo se ha probado en Copilot web |
| 21. Al final, hice dos llamadas | Los dos | 43:00 | Enseñad el enlace al repositorio |
| 22. Cierre | Los dos | 44:30 | Cinco segundos con el QR del evento |

## Si tiene que durar menos

Estos cortes suman unos 8 minutos y dejan el vídeo en unos 37. Van por orden de prioridad:

| Se quita | Se gana |
|---|---|
| Toma A1, Fabric: decid que el gráfico nativo se queda en Fabric | 3:00 |
| Pregunta 1 de la toma A2 | 0:45 |
| Diapositiva 10, la caja. Decid su idea en la 11 | 2:00 |
| Diapositiva 13, contrato. Decid su idea en la 12 | 2:00 |

No quitéis la toma A, la pregunta 5 de la toma A2, la pregunta 6 de las dos tomas, la diapositiva 17 ni la 19: son el contraste, la decisión, el límite y lo que falta por probar.

## Antes de entregar

- [ ] Ver el vídeo entero una vez, con sonido.
- [ ] En la toma A se ve que `da_ventas` responde sin nuestro gráfico, y en la A2, el gráfico con las mismas cifras.
- [ ] Se dice en voz alta que el Data Agent solo admite inglés.
- [ ] No aparecen correos, notificaciones ni nombres de clientes.
- [ ] Si se han acortado esperas, se dice.
- [ ] No se ven IDs del tenant en la barra de direcciones.
- [ ] La entrega ha terminado y el vídeo se abre. **Después**, recoger: desinstalar Gráficos de ventas · Fabric, borrar su configuración OAuth en el portal para desarrolladores de Teams, ejecutar `terraform destroy` en el workspace `fabric` de `infra/container-app` y pausar o borrar la capacidad de Fabric.
