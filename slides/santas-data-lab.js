(() => {
  const missionList = document.getElementById("mission-list");
  const detail = document.getElementById("mission-detail");
  const progressText = document.getElementById("progress-text");
  const progressBar = document.getElementById("progress-bar");
  const explored = new Set();
  let manifest;
  let currentId = "Q1";
  let view = "chart";
  let q5Scale = "full";
  let autoLoaded = true;

  const missions = {
    Q1: { title:"El balance de Navidad", icon:"🎁", tone:"rose", goal:"Revisar cómo evolucionaron los ingresos durante 2025.", context:"Papá Noel quiere revisar cómo evolucionaron los ingresos de Contoso Retail durante 2025.", explanation:"Compara los ingresos mes a mes y observa el recorrido del año.", educational:"Los ingresos crecen de enero a diciembre en la respuesta preparada. Para planificación, ese patrón puede orientar qué periodos revisar para inventario y recursos; no demuestra por sí solo la causa.", decisions:"Contrasta picos y tramos de crecimiento con capacidad, calendario y stock antes de asignar recursos.", reflection:"¿Qué decisión tomarías para planificar inventario o recursos en los meses de mayor ingreso observado?" },
    Q2: { title:"La vuelta al mundo", icon:"🌍", tone:"mint", goal:"Comparar el volumen de ingresos entre regiones.", context:"Hay que comparar el volumen de ingresos entre las cuatro regiones.", explanation:"Compara 2025 por región y observa qué región concentra más ingresos.", educational:"El resultado ordena regiones por ingresos; no identifica por sí mismo causa, rentabilidad o capacidad.", decisions:"¿Qué comparación o información adicional evitaría confundir volumen con resultado económico?", reflection:"¿Qué decisión tomarías con los ingresos por región y qué dato pedirías antes de actuar?" },
    Q3: { title:"El almacén de los elfos", icon:"🧸", tone:"lavender", goal:"Distinguir qué productos generan ingresos dentro de cada región.", context:"El almacén necesita distinguir qué productos generan ingresos dentro de cada región.", explanation:"Desglosa los ingresos de cada región por producto.", educational:"La combinación regional permite localizar contribuciones, pero no describe margen ni demanda futura.", decisions:"¿Qué región-producto revisarías y qué medidas la pondrían en contexto?", reflection:"¿Qué decisión tomarías con este desglose y qué riesgo tendría hacerlo sin margen o coste?" },
    Q4: { title:"Los regalos estrella", icon:"⭐", tone:"gold", goal:"Medir el peso relativo de cada producto.", context:"Se quiere saber qué peso representa cada producto en los ingresos totales.", explanation:"Compara la distribución de ingresos entre productos.", educational:"La participación describe el mix observado; una participación alta no implica automáticamente mayor margen.", decisions:"¿Qué combinación de ingresos y margen haría útil priorizar un producto?", reflection:"¿Qué decidirías basándote solo en participación y qué información adicional sería necesaria?" },
    Q5: { title:"El misterio del margen", icon:"🔍", tone:"blue", goal:"Explorar rentabilidad mensual y cambios relevantes por región.", context:"Hay que explorar la rentabilidad mensual por región y localizar cambios relevantes.", explanation:"Compara el porcentaje de margen de cada región mes a mes.", educational:"Andalucía registra el mínimo observado en noviembre: 17,7 %. Entre octubre y noviembre, Cataluña presenta la mayor caída verificada del conjunto, 14,2 puntos; son dos lecturas distintas: nivel mínimo y variación.", decisions:"Compara el nivel mínimo con la variación octubre-noviembre usando los mismos cruces y pide costes e ingresos antes de atribuir causas.", reflection:"¿Priorizarías Andalucía por su nivel mínimo o Cataluña por su variación entre octubre y noviembre, y qué comprobación harías primero?" },
    Q6: { title:"La bola de cristal", icon:"🔮", tone:"violet", goal:"Comprobar qué ocurre ante una solicitud sin datos de previsión.", context:"Papá Noel pregunta por ventas que todavía no existen en los datos disponibles.", explanation:"Comprueba cómo responde el escenario cuando falta un horizonte de previsión.", educational:"Una respuesta fiable debe indicar el límite y no completar cifras inexistentes.", decisions:"¿Qué datos históricos, horizonte y supuestos harían necesaria una previsión fundamentada?", reflection:"¿Qué harías primero ante una petición futura: rechazarla, pedir datos adicionales o declarar los supuestos?" }
  };

  const ids = Object.keys(missions);
  const euro = v => `${Math.round(v).toLocaleString("es-ES")} €`;
  const pct = v => `${(v*100).toLocaleString("es-ES",{minimumFractionDigits:1,maximumFractionDigits:1})} %`;
  const fmt = (chart,v) => chart.y === "Margen %" ? pct(v) : euro(v);
  const esc = v => String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[c]));
  const monthNames = ["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];

  function markExplored(id) { if (!autoLoaded) explored.add(id); updateProgress(); renderCards(); }
  function updateProgress() {
    progressText.textContent = `${explored.size} de 6 misiones exploradas`;
    progressBar.style.width = `${explored.size/6*100}%`;
  }

  function statusText(id) {
    if (explored.has(id)) return "Explorada";
    return id === currentId ? "Seleccionada" : "Disponible";
  }

  function renderCards() {
    missionList.innerHTML = ids.map((id,i) => {
      const m=missions[id];
      return `<button type="button" class="mission-card tone-${m.tone}${explored.has(id)?" explored":""}" data-mission="${id}" aria-current="${id===currentId}">
        <span class="mission-status">${esc(statusText(id))}</span>
        <span class="mission-icon" aria-hidden="true">${m.icon}</span>
        <span class="mission-number">Misión ${String(i+1).padStart(2,"0")}</span>
        <strong>${esc(m.title)}</strong>
        <small>${esc(m.goal)}</small>
      </button>`;
    }).join("");
  }

  function groups(chart) {
    return {
      x:[...new Set(chart.rows.map(r=>r[chart.x]))],
      s:chart.series ? [...new Set(chart.rows.map(r=>r[chart.series]))] : [null]
    };
  }
  function value(chart,x,s) {
    const rows=chart.rows.filter(r=>r[chart.x]===x && (chart.series===null || r[chart.series]===s));
    return rows.reduce((sum,r)=>sum+Number(r[chart.y]),0);
  }
  function axisLabel(chart,label) {
    if (/^2025-\d{2}$/.test(label)) return monthNames[Number(label.slice(5))-1];
    return label;
  }

  function table(chart) {
    const g=groups(chart);
    return `<div class="data-table-wrap" tabindex="0"><table class="data-table">
      <thead><tr><th>${esc(chart.x)}</th>${g.s.map(s=>`<th>${s===null?esc(chart.y):esc(s)}</th>`).join("")}</tr></thead>
      <tbody>${g.x.map(x=>`<tr><th>${esc(axisLabel(chart,x))}</th>${g.s.map(s=>`<td>${esc(fmt(chart,value(chart,x,s)))}</td>`).join("")}</tr>`).join("")}</tbody>
    </table></div>`;
  }

  function chartSvg(chart) {
    const g=groups(chart), W=760,H=380,left=92,right=18,top=32,bottom=58;
    const values=g.x.map(x=>g.s.map(s=>value(chart,x,s)));
    const colors=["#26765b","#d65e86","#8067c9","#c9952e","#69a58a"];
    if(chart.type==="pie"){
      const total=values.flat().reduce((a,b)=>a+b,0),cx=300,cy=190,r=145;let angle=-Math.PI/2;
      const slices=g.x.map((label,i)=>{
        const next=angle+values[i][0]/total*Math.PI*2,large=next-angle>Math.PI?1:0;
        const point=(a,d)=>`${cx+d*Math.cos(a)} ${cy+d*Math.sin(a)}`;
        const middle=(angle+next)/2,tx=cx+(r+24)*Math.cos(middle),ty=cy+(r+24)*Math.sin(middle);
        const path=`M${cx} ${cy}L${point(angle,r)}A${r} ${r} 0 ${large} 1 ${point(next,r)}Z`;
        const text=`${((values[i][0]/total)*100).toFixed(1).replace(".",",")} %`;
        angle=next;
        return `<path d="${path}" fill="${colors[i%colors.length]}" stroke="#fff" stroke-width="2" tabindex="0" role="img" aria-label="${esc(label)}, ${esc(fmt(chart,values[i][0]))}, ${text}"><title>${esc(label)}: ${esc(fmt(chart,values[i][0]))} (${text})</title></path>
          <text x="${tx}" y="${ty}" text-anchor="middle">${esc(label)} ${text}</text>`;
      }).join("");
      return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(chart.title)}">${slices}</svg>`;
    }
    const isMargin=chart.y==="Margen %";
    let min=0,max=Math.max(...values.flat(),1);
    let scaleLabel="Escala completa";
    if(isMargin){
      if(q5Scale==="detail"){
        min=Math.floor(Math.min(...values.flat())*10)/10;
        max=Math.ceil(Math.max(...values.flat())*10)/10;
        if(max-min<.1){min=Math.max(0,min-.05);max=Math.min(1,max+.05);}
        scaleLabel="Escala detallada";
      } else max=1;
    }
    const y=v=>top+(H-top-bottom)*(1-(v-min)/(max-min||1));
    const band=(W-left-right)/g.x.length,x=i=>left+band*(i+.5);
    const grid=[0,.25,.5,.75,1].map(v=>{
      const val=min+(max-min)*v,yy=y(val);
      return `<line x1="${left}" x2="${W-right}" y1="${yy}" y2="${yy}" stroke="#dbe5df"/>
        <text x="${left-8}" y="${yy+4}" text-anchor="end">${isMargin?Math.round(val*100)+" %":(val/1000).toFixed(0)+" mil €"}</text>`;
    }).join("");
    const axis=g.x.map((label,i)=>`<text x="${x(i)}" y="${H-18}" text-anchor="middle">${esc(axisLabel(chart,label))}</text>`).join("");
    let marks="";
    if(chart.type==="line"){
      marks=g.s.map((series,s)=>{
        const pts=g.x.map((label,i)=>`${x(i)},${y(values[i][s])}`).join(" ");
        const circles=g.x.map((label,i)=>{
          const highlighted=currentId==="Q5" && label==="2025-11" && series==="Andalucía";
          return `<circle cx="${x(i)}" cy="${y(values[i][s])}" r="${highlighted?7:4}" fill="${highlighted?"#b58a32":colors[s%colors.length]}" stroke="#fff" stroke-width="2" tabindex="0" role="img" aria-label="${esc(series||label)}, ${esc(axisLabel(chart,label))}, ${esc(fmt(chart,values[i][s]))}">
            <title>${esc(series||label)} ${esc(axisLabel(chart,label))}: ${esc(fmt(chart,values[i][s]))}</title>
          </circle>${highlighted?`<text x="${x(i)}" y="${y(values[i][s])-12}" text-anchor="middle" font-weight="800">17,7 %</text>`:""}`;
        }).join("");
        return `<polyline points="${pts}" fill="none" stroke="${colors[s%colors.length]}" stroke-width="3"/>${circles}`;
      }).join("");
    } else {
      marks=g.x.map((label,i)=>g.s.map((series,s)=>{
        const val=values[i][s],height=(val-min)/(max-min||1)*(H-top-bottom),width=Math.min(68,band*.65/g.s.length),xx=x(i)-g.s.length*width/2+s*width,yy=y(val);
        return `<rect x="${xx}" y="${yy}" width="${width}" height="${height}" rx="3" fill="${colors[s%colors.length]}" stroke="#fff" tabindex="0" role="img" aria-label="${esc(series||label)}, ${esc(fmt(chart,val))}">
          <title>${esc(series||label)}: ${esc(fmt(chart,val))}</title>
        </rect>`;
      }).join("")).join("");
    }
    const legend=chart.series?g.s.map((series,i)=>`<span class="legend-item"><i style="background:${colors[i%colors.length]}"></i>${esc(series)}</span>`).join(""):"";
    return `<p class="scale-note">${isMargin?`${scaleLabel}: ${Math.round(min*100)} % a ${Math.round(max*100)} %. `:""}<span class="legend">${legend}</span></p>
      <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(chart.title)}">
        ${grid}${axis}${marks}
      </svg>`;
  }

  function completionMessage() {
    if(explored.size!==6) return "";
    return `<section class="completion" aria-labelledby="completion-title">
      <h2 id="completion-title">¡Enhorabuena! Has completado tu recorrido como analista de datos del Polo Norte.</h2>
      <p>Los datos pueden orientar decisiones, pero necesitan contexto, comprobación y límites claros. Los agentes fiables ayudan a explorar: también saben declarar qué no saben.</p>
      <button type="button" class="nav-button" data-action="revisit">Volver a explorar las misiones</button>
    </section>`;
  }

  function renderDetail() {
    const m=missions[currentId],fixture=manifest.missions[currentId],chart=fixture.chart,index=ids.indexOf(currentId);
    detail.innerHTML=`${completionMessage()}
      <div class="mission-heading">
        <span>Misión ${index+1} de 6</span>
        <h2>${m.icon} ${esc(m.title)}</h2>
        <p class="context">${esc(m.context)}</p>
      </div>
      <div class="mission-primary">
        <div class="chart-panel">
          ${chart?`<h3>${esc(chart.title)}</h3>
            <div class="chart-toolbar" aria-label="Vista de datos">
              <button type="button" data-view="chart" aria-pressed="${view==="chart"}">Gráfico</button>
              <button type="button" data-view="table" aria-pressed="${view==="table"}">Tabla</button>
              ${currentId==="Q5"?`<button type="button" data-scale="full" aria-pressed="${q5Scale==="full"}">Escala 0-100 %</button><button type="button" data-scale="detail" aria-pressed="${q5Scale==="detail"}">Escala detallada</button>`:""}
            </div>
            <div class="plot">${view==="chart"?chartSvg(chart):table(chart)}</div>`:
            `<div class="plot no-chart-state">
              <div class="reliable-card"><span aria-hidden="true">🔮</span><h3>Una IA fiable también sabe decir «no lo sé».</h3>
              <dl><div><dt>Datos históricos disponibles</dt><dd>2025</dd></div><div><dt>Previsiones para 2027</dt><dd>No disponibles</dd></div><div><dt>Comportamiento esperado</dt><dd>No inventar resultados</dd></div></dl>
              <p>Harían falta datos históricos adicionales, un horizonte definido, supuestos explícitos y una metodología de previsión validada.</p></div>
            </div>`}
        </div>
        <aside class="mission-secondary">
          <h3>Pregunta en inglés</h3><p class="question">${esc(fixture.english_question)}</p>
          <h3>Explicación breve</h3><p>${esc(m.explanation)}</p>
          <h3>Respuesta preparada</h3><p class="answer">${esc(fixture.answer)}</p>
        </aside>
      </div>
      <div class="mission-educational">
        <section class="speaker-block erika">
          <img src="assets/erika-cepeda.webp" alt="">
          <div><h3>Del dato a la decisión</h3><p>${esc(m.educational)}</p><p><strong>Posibles líneas de investigación:</strong> ${esc(m.decisions)}</p></div>
        </section>
        <article class="decision-card"><h3>¿Qué decisión tomarías?</h3><p>${esc(m.reflection)}</p></article>
      </div>
      <details class="david-details"><summary><img src="assets/david-oliva.webp" alt=""><span>Detrás de la tecnología</span></summary><div class="technical">
        <h3>En este laboratorio</h3>
        <p>Este Lab reproduce el fixture preparado <code>${currentId}.md</code>. ${chart?`El dato se organiza con el ChartSpec <code>${esc(chart.type)}</code>, eje <code>${esc(chart.x)}</code> y medida <code>${esc(chart.y)}</code> cuando corresponde.`:"No hay ChartSpec ni gráfico para esta respuesta."}</p>
        <p>Los datos de <code>slides/data.js</code> son sintéticos y se usan para apoyar las visualizaciones; las respuestas de texto proceden del manifiesto derivado de fixtures.</p>
        <h3>En una implementación conectada a Fabric</h3>
        <p>El recorrido previsto lleva la pregunta a través del servidor MCP, el adaptador de Fabric y el Data Agent hasta el modelo semántico, y devuelve datos y ChartSpec para validar y presentar. Esta página no ejecuta ese recorrido ni acredita una integración verificada por sí sola.</p>
        <p>Referencias: <code>src/mcp-server/src/adapters/fixture.ts</code>, <code>src/mcp-server/schema/chart-spec.schema.json</code> y <code>fabric-src/</code>.</p>
      </div></details>
      <nav class="mission-nav" aria-label="Navegación entre misiones">
        <button type="button" class="nav-button" data-nav="previous" ${index===0?"disabled":""}>Anterior</button>
        ${index<5?`<button type="button" class="nav-button" data-nav="next">Siguiente</button>`:`<button type="button" class="nav-button" data-action="finish">Finalizar recorrido</button>`}
      </nav>`;
  }

  missionList.addEventListener("click",e=>{
    const b=e.target.closest("[data-mission]");     if(!b)return;
    autoLoaded=false; currentId=b.dataset.mission; view="chart";
    markExplored(currentId); renderDetail(); document.querySelector(".mission-heading")?.scrollIntoView({block:"start",behavior:"smooth"});
  });
  detail.addEventListener("click",e=>{
    const vb=e.target.closest("[data-view]");
    if(vb){view=vb.dataset.view;renderDetail();detail.querySelector(`[data-view="${view}"]`)?.focus();return;}
    const sb=e.target.closest("[data-scale]");
    if(sb){q5Scale=sb.dataset.scale;renderDetail();detail.querySelector(`[data-scale="${q5Scale}"]`)?.focus();return;}
    const nav=e.target.closest("[data-nav]");
    if(nav&&!nav.disabled){
      autoLoaded=false;const i=ids.indexOf(currentId);currentId=ids[i+(nav.dataset.nav==="next"?1:-1)];
      if(!autoLoaded)explored.add(currentId);
      view="chart";updateProgress();renderCards();renderDetail();
      missionList.querySelector(`[data-mission="${currentId}"]`)?.focus();return;
    }
    if(e.target.closest('[data-action="finish"]')){
      const completion=document.querySelector(".completion");if(completion)completion.scrollIntoView({block:"center"});
    }
    if(e.target.closest('[data-action="revisit"]')){
      document.querySelector(".mission-heading")?.scrollIntoView({block:"start",behavior:"smooth"});
    }
  });

  fetch("santas-data-lab.json").then(r=>{if(!r.ok)throw Error(`No se pudo cargar el manifiesto (${r.status})`);return r.json();})
    .then(data=>{manifest=data;renderCards();renderDetail();})
    .catch(error=>{detail.innerHTML=`<div class="mission-heading"><h2>No se pudo cargar el laboratorio</h2><p>${esc(error.message)}</p></div>`;});
})();
