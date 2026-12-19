import { readdirSync, readFileSync } from "node:fs";

import type { DataAgent } from "./index.ts";

const FOLDER = new URL("../../fixtures/", import.meta.url);

/** Cada archivo lleva la pregunta en español en la primera línea, su versión en inglés en la segunda y, debajo, la respuesta. */
const ANSWERS = readdirSync(FOLDER).filter((name) => name.endsWith(".md")).sort().map((name) => {
  const lines = readFileSync(new URL(name, FOLDER), "utf8").split(/\r?\n/);
  const headings = lines.findIndex((line) => !line.startsWith("# "));
  const questions = lines.slice(0, headings).map((line) => line.replace(/^# /, ""));
  return { question: questions[0] ?? "", questions, answer: lines.slice(headings).join("\n").trim() };
});

const normalize = (text: string) =>
  text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().replace(/[^a-z0-9%]+/g, " ").trim();

/** Respuestas preparadas a partir del CSV. No llama a Fabric. */
export const fixture: DataAgent = {
  simulated: true,
  async ask(question) {
    const match = ANSWERS.find((item) => item.questions.some((known) => normalize(known) === normalize(question)));
    return match?.answer
      ?? `No tengo una respuesta preparada para esa pregunta. Con datos simulados puedo responder a estas:\n${ANSWERS.map((item) => `- ${item.question}`).join("\n")}`;
  },
};
