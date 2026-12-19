/* Pie, nieve y arranque de la presentación. Sin dependencias, salvo reveal.js. */
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const printing = /print-pdf/.test(location.search);
const sections = [...document.querySelectorAll(".slides > section")];

/* Cada diapositiva de contenido lleva el pie del evento y el adorno de la esquina, como en el PowerPoint. */
const FLAKE = '<svg class="flake" viewBox="0 0 44 44" aria-hidden="true"><text x="2" y="24" font-size="20" fill="#b9cdc2">❄</text>' +
  '<circle cx="34" cy="8" r="3" fill="#f4c430" opacity=".7"/><circle cx="30" cy="34" r="3" fill="#ad1859" opacity=".35"/></svg>';
for (const section of sections) {
  if (section.classList.contains("dark")) continue;
  section.insertAdjacentHTML("beforeend", FLAKE +
    '<div class="foot"><img src="assets/fuge.webp" alt=""><span>Fabric User Group ESP</span><span>Fabric Christmas Presents 2026 · <b>#FUGE</b></span></div>');
}

/* Nieve, solo en la portada y en el cierre */
const snow = document.getElementById("snow");
const ctx = snow.getContext("2d");
const flakes = Array.from({ length: 60 }, () => ({
  x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2.4, v: 0.02 + Math.random() * 0.04, p: Math.random() * 7,
}));
let snowing = false, last = 0;
function fall(now) {
  if (!snowing) return;
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
  last = now;
  if (snow.width !== innerWidth || snow.height !== innerHeight) { snow.width = innerWidth; snow.height = innerHeight; }
  ctx.clearRect(0, 0, snow.width, snow.height);
  ctx.fillStyle = "rgba(255,255,255,.5)";
  for (const f of flakes) {
    f.y = (f.y + f.v * dt) % 1.02;
    ctx.beginPath();
    ctx.arc((f.x + Math.sin(now / 2600 + f.p) * 0.012) * snow.width, f.y * snow.height, f.r, 0, 7);
    ctx.fill();
  }
  requestAnimationFrame(fall);
}

function enter(section) {
  const snowy = section.classList.contains("dark") && !still && !printing;
  document.documentElement.classList.toggle("snowing", snowy);
  if (snowy && !snowing) { last = performance.now(); requestAnimationFrame(fall); }
  snowing = snowy;
}

Reveal.on("ready", () => enter(Reveal.getCurrentSlide()));
Reveal.on("slidechanged", e => enter(e.currentSlide));

Reveal.initialize({
  width: 1280, height: 720, margin: 0, center: false,
  hash: true, controls: false, progress: true, slideNumber: false,
  transition: still ? "none" : "fade", transitionSpeed: "fast", backgroundTransition: "fade",
  scrollActivationWidth: null, // su vista con scroll no respeta estos estilos
  plugins: [RevealNotes],
});
