import { fixture } from "./fixture.ts";

/** De dónde salen las respuestas. `ask` devuelve el texto del agente tal cual, sin validar. */
export interface DataAgent {
  simulated: boolean;
  ask(question: string): Promise<string>;
}

export function adapterFor(name = "fixture"): DataAgent {
  if (name === "fixture") return fixture;
  if (name === "fabric") throw new Error("El adaptador fabric todavía no está disponible: se construye en la fase 5.");
  throw new Error(`El adaptador ${name} no existe. Opciones: fixture, fabric.`);
}
