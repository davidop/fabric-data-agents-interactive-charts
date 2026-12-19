/* Gráfico interactivo de la diapositiva "pregunta". Dibuja en SVG las cifras de referencia de data.js,
   calculadas a partir de sales.csv. No llama a ningún agente: sirve para comprobar lo que responde el real. */
(() => {
  const root = document.getElementById("chart");
  const { meses, regiones, productos, ingresos, coste } = window.VENTAS;
  const COLOR = {};
  ["#1b8a5f", "#d91c24", "#3a76c4", "#c98500", "#7d55b5"].forEach((color, i) => {
    if (regiones[i]) COLOR[regiones[i]] = color;
    COLOR[productos[i]] = color;
  });
  const W = 760, H = 372, LEFT = 86, RIGHT = 16, TOP = 14, BOTTOM = 34;
  const NAMES = { line: "Línea", column: "Columnas", stackedColumn: "Apiladas", pie: "Circular" };

  const sum = (table, keep) => {
    let total = 0;
    table.forEach((month, m) => month.forEach((region, r) => region.forEach((value, p) => { if (keep(m, r, p)) total += value; })));
    return total;
  };
  const euros = value => Math.round(value).toLocaleString("es-ES", { useGrouping: "always" }) + " €";
  const percent = value => (value * 100).toLocaleString("es-ES", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + " %";
  const monthName = key => ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"][Number(key.slice(5)) - 1];

  /* Cada pregunta da unas categorías, unas series y un valor por cruce, como el contrato ChartSpec. */
  const QUESTIONS = {
    Q1: { title: "Ingresos por mes", x: meses, label: monthName, types: ["line", "column"],
      answer: "Los ingresos acaban el año en 95.485 €, más del doble que en enero.",
      value: x => sum(ingresos, m => meses[m] === x) },
    Q2: { title: "Ingresos por región", x: regiones, types: ["column", "pie"],
      answer: "Madrid es la región con más ingresos: 244.813 €, un 34,4 % del total.",
      value: x => sum(ingresos, (m, r) => regiones[r] === x) },
    Q3: { title: "Ingresos por región y producto", x: regiones, series: productos, types: ["stackedColumn", "column"],
      answer: "El portátil aporta más de la mitad de los ingresos en las cuatro regiones.",
      value: (x, s) => sum(ingresos, (m, r, p) => regiones[r] === x && productos[p] === s) },
    Q4: { title: "Ingresos por producto", x: productos, types: ["pie", "column"],
      answer: "El portátil supone el 57,0 % de los ingresos. El monitor, un 19,0 %.",
      value: x => sum(ingresos, (m, r, p) => productos[p] === x) },
    Q5: { title: "Margen % por mes y región", x: meses, label: monthName, series: regiones, types: ["line"], format: percent,
      answer: "En noviembre, con los descuentos, el margen baja en las cuatro regiones.",
      value: (x, s) => {
        const keep = (m, r) => meses[m] === x && regiones[r] === s;
        return 1 - sum(coste, keep) / sum(ingresos, keep);
      } },
    Q6: { answer: "No puedo responder: solo tengo ventas de 2025 y ninguna previsión.",
      reason: "La respuesta no trae datos válidos, así que no se dibuja nada." },
  };

  let state = {};

  function ticks(max) {
    const raw = max / 4, power = 10 ** Math.floor(Math.log10(raw));
    const step = [1, 2, 2.5, 5, 10].map(n => n * power).find(n => n >= raw);
    return Array.from({ length: Math.ceil(max / step - 1e-9) + 1 }, (_, i) => i * step);
  }

  function plot(q) {
    const series = q.series ? q.series.filter(name => !state.hidden.has(name)) : [null];
    const format = q.format || euros, label = q.label || (x => x);
    const values = q.x.map(x => series.map(s => q.value(x, s)));
    if (state.type === "pie") return pie(q, values.map(row => row[0]), format);

    const stacked = state.type === "stackedColumn";
    const scale = ticks(Math.max(...values.map(row => (stacked ? row.reduce((a, b) => a + b, 0) : Math.max(...row)))));
    const top = scale.at(-1), band = (W - LEFT - RIGHT) / q.x.length;
    const y = value => TOP + (H - TOP - BOTTOM) * (1 - value / top), x = i => LEFT + band * (i + 0.5);
    const color = name => (name ? COLOR[name] : "#1b8a5f");
    const short = value => (q.format ? Math.round(value * 100) + " %" : value ? (value / 1000).toLocaleString("es-ES") + " mil €" : "0 €");

    let marks = "";
    if (state.type === "line") {
      marks = series.map((name, s) => `<path d="M${values.map((row, i) => `${x(i)} ${y(row[s])}`).join("L")}" fill="none" stroke="${color(name)}" stroke-width="2.5" stroke-linejoin="round"/>`
        + values.map((row, i) => `<circle class="pt" data-i="${i}" cx="${x(i)}" cy="${y(row[s])}" r="4.5" fill="${color(name)}" stroke="#fff" stroke-width="2"/>`).join("")).join("");
    } else {
      const width = Math.min(stacked || series.length === 1 ? 74 : 150, band * 0.7);
      values.forEach((row, i) => {
        let base = 0;
        row.forEach((value, s) => {
          const w = stacked ? width : width / row.length - (row.length > 1 ? 2 : 0);
          const left = stacked ? x(i) - width / 2 : x(i) - width / 2 + s * (width / row.length);
          const height = Math.max(1, y(base) - y(base + value) - (stacked && s ? 2 : 0));
          marks += `<rect class="bar" x="${left}" y="${y(base + value)}" width="${w}" height="${height}" rx="${stacked ? 0 : 3}" fill="${color(series[s])}"/>`;
          if (stacked) base += value;
        });
      });
    }
    const grid = scale.map(v => `<path d="M${LEFT} ${y(v)}H${W - RIGHT}" stroke="${v ? "#e3ebe6" : "#8fa89b"}"/><text x="${LEFT - 10}" y="${y(v) + 5}" text-anchor="end">${short(v)}</text>`).join("");
    const axis = q.x.map((key, i) => `<text x="${x(i)}" y="${H - 8}" text-anchor="middle">${label(key)}</text>`).join("");
    const hits = q.x.map((key, i) => {
      const lines = series.map((s, n) => [s, format(values[i][n])]);
      if (stacked && lines.length > 1) lines.push(["Total", format(values[i].reduce((a, b) => a + b, 0))]);
      return hit(`<rect x="${LEFT + band * i}" y="${TOP}" width="${band}" height="${H - TOP - BOTTOM}"`, label(key), lines, x(i), TOP);
    }).join("");
    return grid + axis + marks + hits;
  }

  function pie(q, values, format) {
    const total = values.reduce((a, b) => a + b, 0), cx = 300, cy = H / 2, r = 156;
    let angle = -Math.PI / 2, out = "", hits = "";
    q.x.forEach((key, i) => {
      const next = angle + (values[i] / total) * 2 * Math.PI, middle = (angle + next) / 2;
      const at = (a, d) => `${cx + d * Math.cos(a)} ${cy + d * Math.sin(a)}`;
      const path = `M${cx} ${cy}L${at(angle, r)}A${r} ${r} 0 ${next - angle > Math.PI ? 1 : 0} 1 ${at(next, r)}Z`;
      const lx = cx + (r + 18) * Math.cos(middle), ly = cy + (r + 18) * Math.sin(middle) + 5;
      out += `<path d="${path}" fill="${COLOR[key]}" stroke="#fff" stroke-width="2"/>
        <text x="${lx}" y="${ly}" text-anchor="${Math.cos(middle) < 0 ? "end" : "start"}" class="strong">${key} ${percent(values[i] / total)}</text>`;
      hits += hit(`<path d="${path}"`, key, [[null, format(values[i])], [null, percent(values[i] / total)]], cx + r * 0.6 * Math.cos(middle), cy + r * 0.6 * Math.sin(middle));
      angle = next;
    });
    return out + hits;
  }

  const hit = (shape, title, lines, x, y) =>
    `${shape} class="hit" tabindex="0" role="img" aria-label="${title}: ${lines.map(([name, value]) => (name ? `${name} ${value}` : value)).join(", ")}" data-x="${x}" data-y="${y}" data-tip='${JSON.stringify([title, lines])}'/>`;

  function showTip(target) {
    const tip = root.querySelector(".tip");
    if (!target) { tip.hidden = true; return; }
    const [title, lines] = JSON.parse(target.dataset.tip);
    tip.innerHTML = `<b>${title}</b>${lines.map(([name, value]) => `<span>${name ? `<i style="background:${COLOR[name] || "transparent"}"></i>${name}` : ""}<strong>${value}</strong></span>`).join("")}`;
    tip.hidden = false;
    const x = Number(target.dataset.x), right = x > W / 2;
    tip.style.left = right ? "auto" : `${x + 18}px`;
    tip.style.right = right ? `${W - x + 18}px` : "auto";
    tip.style.top = `${Math.min(Number(target.dataset.y) + 6, H - 60 - lines.length * 26)}px`;
  }

  function table(q) {
    const series = q.series || [null], format = q.format || euros, label = q.label || (x => x);
    return `<div class="rows" tabindex="0"><table><thead><tr><th></th>${series.map(s => `<th>${s || "Ingresos"}</th>`).join("")}</tr></thead><tbody>${
      q.x.map(x => `<tr><th>${label(x)}</th>${series.map(s => `<td>${format(q.value(x, s))}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  }

  function draw() {
    const q = QUESTIONS[state.id];
    document.querySelectorAll("[data-q]").forEach(button => button.setAttribute("aria-pressed", button.dataset.q === state.id));
    if (!q.x) {
      root.innerHTML = `<p class="answer">${q.answer}</p><div class="nochart"><b>Sin gráfico</b><p>${q.reason}</p></div>`;
      return;
    }
    const button = (name, value, text, pressed, extra = "") => `<button type="button" data-${name}="${value}" aria-pressed="${pressed}">${extra}${text}</button>`;
    root.innerHTML = `<p class="answer">${q.answer}</p>
      <div class="bar-top"><h3>${q.title}</h3><span class="ref">Referencia · sales.csv</span>
        <span class="tools">${q.types.map(type => button("type", type, NAMES[type], !state.table && state.type === type)).join("")}${button("table", "1", "Tabla", state.table)}</span></div>
      <div class="plot">${state.table ? table(q) : `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="group" aria-label="${q.title}">${plot(q)}</svg>`}<div class="tip" hidden></div></div>
      <div class="legend">${q.series && !state.table ? q.series.map(name => button("series", name, name, !state.hidden.has(name), `<i style="background:${COLOR[name]}"></i>`)).join("") + "<small>Pulsa una serie para ocultarla</small>" : ""}</div>`;
  }

  function ask(id) {
    state = { id, type: QUESTIONS[id].types?.[0], hidden: new Set(), table: false };
    draw();
  }

  document.addEventListener("click", event => {
    const button = event.target.closest("[data-q], #chart button");
    if (!button) return;
    const { q, type, table: rows, series } = button.dataset;
    if (q) return ask(q);
    if (type) Object.assign(state, { type, table: false });
    if (rows) state.table = true;
    if (series) {
      const hidden = state.hidden;
      if (hidden.has(series)) hidden.delete(series);
      else if (hidden.size < QUESTIONS[state.id].series.length - 1) hidden.add(series);
    }
    draw();
    const same = type ? `[data-type="${type}"]` : rows ? "[data-table]" : `[data-series="${series}"]`;
    root.querySelector(same)?.focus();
  });
  for (const name of ["mouseover", "focusin"]) root.addEventListener(name, event => root.querySelector(".tip") && showTip(event.target.closest(".hit")));
  root.addEventListener("mouseleave", () => root.querySelector(".tip") && showTip(null));

  ask("Q1");
})();
