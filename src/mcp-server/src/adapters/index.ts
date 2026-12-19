import type { Access } from "../entra.ts";

/** De dónde salen las respuestas: el Data Agent de Fabric, con la identidad de quien pregunta. */
export interface DataAgent {
  /** Quién puede preguntar. Sin esto, el servidor no arranca. */
  access: Access;
  /** Devuelve el texto del agente tal cual, sin validar. `agentToken` es la identidad de quien pregunta. */
  ask(question: string, agentToken?: string): Promise<string>;
}
