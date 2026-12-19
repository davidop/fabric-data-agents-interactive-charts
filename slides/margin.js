/* Gráfico pequeño de la diapositiva 7: margen % por mes y región, calculado de data.js como en chart.js. */
(() => {
  const root = document.getElementById("mini");
  if (!root) return;
  const { meses, regiones, ingresos, coste } = window.VENTAS;
  const COLOR = ["#1b8a5f", "#d91c24", "#3a76c4", "#c98500"];
  const MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  const W = 500, H = 150, LEFT = 40, RIGHT = 8, TOP = 8, BOTTOM = 24, MAX = 0.4;
  const sum = (table, m, r) => table[m][r].reduce((a, b) => a + b, 0);
  const x = m => LEFT + (m * (W - LEFT - RIGHT)) / (meses.length - 1);
  const y = v => TOP + (1 - v / MAX) * (H - TOP - BOTTOM);

  let svg = "";
  for (let t = 0; t <= MAX + 1e-9; t += 0.1) {
    svg += `<path d="M${LEFT} ${y(t)}H${W - RIGHT}" stroke="#e3ebe6"/><text x="${LEFT - 8}" y="${y(t) + 4}" text-anchor="end">${Math.round(t * 100)}%</text>`;
  }
  MONTHS.forEach((name, m) => { svg += `<text x="${x(m)}" y="${H - 6}" text-anchor="middle">${name}</text>`; });
  regiones.forEach((region, r) => {
    const points = meses.map((_, m) => `${x(m).toFixed(1)},${y(1 - sum(coste, m, r) / sum(ingresos, m, r)).toFixed(1)}`);
    svg += `<polyline points="${points.join(" ")}" fill="none" stroke="${COLOR[r]}" stroke-width="2.2" stroke-linejoin="round"/>`;
  });
  root.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Margen % por mes de las cuatro regiones: en noviembre baja en todas">${svg}</svg>
    <div class="mini-legend">${regiones.map((region, r) => `<span><i style="background:${COLOR[r]}"></i>${region}</span>`).join("")}</div>`;
})();
