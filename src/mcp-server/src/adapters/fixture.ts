import { readdirSync, readFileSync } from "node:fs";

import type { DataAgent } from "./index.ts";

const FOLDER = new URL("../../fixtures/", import.meta.url);

/** Cada archivo lleva la pregunta en la primera línea y, debajo, la respuesta. */
const ANSWERS = readdirSync(FOLDER).filter((name) => name.endsWith(".md")).sort().map((name) => {
  const [heading = "", ...lines] = readFileSync(new URL(name, FOLDER), "utf8").split(/\r?\n/);
  return { question: heading.replace(/^# /, ""), answer: lines.join("\n").trim() };
});

const normalize = (text: string) =>
  text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().replace(/[^a-z0-9%]+/g, " ").trim();

/** Respuestas preparadas a partir del CSV. No llama a Fabric. */
export const fixture: DataAgent = {
  simulated: true,
  async ask(question) {
    const match = ANSWERS.find((item) => normalize(item.question) === normalize(question));
    return match?.answer
      ?? `No tengo una respuesta preparada para esa pregunta. Con datos simulados puedo responder a estas:\n${ANSWERS.map((item) => `- ${item.question}`).join("\n")}`;
  },
};
