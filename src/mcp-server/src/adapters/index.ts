import type { Access } from "../entra.ts";
import { fabric } from "./fabric.ts";
import { fixture } from "./fixture.ts";

/** De dónde salen las respuestas. */
export interface DataAgent {
  simulated: boolean;
  /** Quién puede preguntar. Sin esto, el servidor solo sirve datos simulados. */
  access?: Access;
  /** Devuelve el texto del agente tal cual, sin validar. `agentToken` es la identidad de quien pregunta. */
  ask(question: string, agentToken?: string): Promise<string>;
}

export function adapterFor(name = "fixture", env = process.env, fetch = globalThis.fetch): DataAgent {
  if (name === "fixture") return fixture;
  if (name === "fabric") return fabric(env, fetch);
  throw new Error(`El adaptador ${name} no existe. Opciones: fixture, fabric.`);
}
