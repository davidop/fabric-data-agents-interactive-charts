import assert from "node:assert/strict";
import { after, before, beforeEach, afterEach, test } from "node:test";

import { chromium, type Browser, type Page } from "playwright-core";

import { startHost } from "./host.ts";

// Usa el navegador del equipo: no descarga ninguno.
const channel = process.env.BROWSER_CHANNEL ?? (process.platform === "win32" ? "msedge" : "chrome");

let host: Awaited<ReturnType<typeof startHost>>;
let browser: Browser;
let page: Page;
let problems: string[];

before(async () => {
  host = await startHost({ port: 0 });
  browser = await chromium.launch({ channel });
});
after(async () => {
  await browser?.close();
  await host?.close();
});
beforeEach(async () => {
  problems = [];
  page = await browser.newPage({ viewport: { width: 760, height: 900 } });
  page.on("console", (message) => { if (["error", "warning"].includes(message.type())) problems.push(message.text()); });
  page.on("pageerror", (error) => problems.push(error.message));
  page.on("request", (request) => { if (!/^(data:|blob:|about:)/.test(request.url()) && !request.url().startsWith(host.url)) problems.push(`Petición externa: ${request.url()}`); });
});
afterEach(async () => {
  await page.close();
  assert.deepEqual(problems, []);
});

async function open(query: string) {
  await page.goto(`${host.url}/?${query}`);
  return page.frameLocator("iframe");
}

for (const [id, title] of [["Q1", "Ingresos por mes"], ["Q2", "Ingresos por región"], ["Q3", "Ingresos por región y producto"], ["Q4", "Ingresos por producto"], ["Q5", "Margen % por mes y región"]]) {
  test(`${id} dibuja el gráfico con la etiqueta de datos simulados`, async () => {
    const widget = await open(`q=${id}`);
    await widget.getByRole("heading", { name: title, exact: true }).waitFor();
    await widget.getByText("Datos simulados", { exact: true }).waitFor();
    await widget.locator(".chart svg path").first().waitFor();
  });
}

test("al pasar por un punto se ve su valor", async () => {
  const widget = await open("q=Q2");
  await widget.locator(".chart svg .mark-rect path").nth(2).hover();
  await widget.getByText("244.813 €").first().waitFor();
});

test("cambia de tipo de gráfico sin volver a preguntar", async () => {
  const widget = await open("q=Q2");
  const pie = widget.getByRole("button", { name: "Circular" });
  await pie.click();
  assert.equal(await pie.getAttribute("aria-pressed"), "true");
  await widget.locator(".chart svg .mark-arc path").nth(3).waitFor();
});

test("los porcentajes del circular van en español", async () => {
  const widget = await open("q=Q4");
  await widget.locator(".chart svg text", { hasText: "57,05%" }).waitFor({ timeout: 5000 });
});

test("filtra por serie con el teclado y siempre deja una visible", async () => {
  const widget = await open("q=Q5");
  const names = ["Andalucía", "Cataluña", "Madrid", "País Vasco"];
  const lines = widget.locator(".chart svg .mark-line path");
  await lines.nth(3).waitFor();
  for (const name of names) {
    await widget.getByRole("button", { name }).focus();
    await page.keyboard.press("Space");
  }
  assert.deepEqual(await Promise.all(names.map((name) => widget.getByRole("button", { name }).getAttribute("aria-pressed"))), ["false", "false", "false", "true"]);
  await lines.nth(1).waitFor({ state: "detached" });
  assert.equal(await lines.count(), 1);
});

test("el gráfico se recorre con el teclado y se anuncia en español", async () => {
  const widget = await open("q=Q2");
  await widget.locator(".chart svg path").first().waitFor();
  await widget.getByRole("group", { name: /^Ingresos por región\. Pulsa Intro/ }).waitFor({ timeout: 5000 });
  const focused = () => widget.locator("body").evaluate(() => document.activeElement!.getAttribute("aria-label") ?? "");
  const press = async (key: string) => { await page.keyboard.press(key); await page.waitForTimeout(150); };

  await widget.getByRole("button", { name: "Tabla" }).focus();
  for (const key of ["Tab", "Enter", "Enter"]) await press(key);
  assert.equal(await focused(), "Eje vertical: Ingresos");
  await press("Tab");
  assert.equal(await focused(), "Eje horizontal: Región");
  for (const key of ["Tab", "Enter"]) await press(key);
  assert.match(await focused(), /Andalucía.*140\.554 €/);
  for (let i = 0; i < 5; i++) await press("Escape");
  await press("Tab");
  assert.equal(await focused(), "");
});

test("la tabla muestra los mismos datos", async () => {
  const widget = await open("q=Q2");
  await widget.getByRole("button", { name: "Tabla" }).click();
  const text = await widget.getByRole("table").innerText();
  for (const value of ["140.554 €", "189.743 €", "244.813 €", "136.015 €"]) assert.ok(text.includes(value), value);
});

test("sin datos válidos explica el motivo y no dibuja nada", async () => {
  const widget = await open("q=Q6");
  await widget.getByText("La respuesta no incluye datos para dibujar.").waitFor();
  assert.equal(await widget.locator("svg").count(), 0);
});

test("avisa mientras espera y si la consulta falla", async () => {
  await (await open("q=Q1&state=loading")).getByRole("status").waitFor();
  await (await open("q=Q1&state=error")).getByRole("alert").waitFor();
});

test("respeta el tema del host", async () => {
  const background = async (theme: string) => {
    const widget = await open(`q=Q1&theme=${theme}`);
    await widget.getByRole("heading").waitFor();
    return widget.locator("body").evaluate((body) => getComputedStyle(body).backgroundColor);
  };
  assert.notEqual(await background("light"), await background("dark"));
});

test("cabe en el ancho mínimo de Copilot y ajusta su altura", async () => {
  await page.setViewportSize({ width: 320, height: 900 });
  const widget = await open("q=Q5");
  await widget.locator(".chart svg path").first().waitFor();
  await page.waitForTimeout(500);
  const size = await widget.locator("html").evaluate((html) => [html.scrollWidth - html.clientWidth, html.scrollHeight - html.clientHeight]);
  assert.deepEqual(size, [0, 0]);
});
