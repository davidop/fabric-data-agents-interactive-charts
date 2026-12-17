export interface Network {
  port: number;
  /** Dónde escucha. Solo en el propio equipo, salvo que se diga otra cosa. */
  host: string;
  /** La dirección https por la que llegan los clientes de fuera. Sin ella, solo se aceptan direcciones locales. */
  publicUrl?: URL;
}

/** Lee `PORT`, `HOST` y `PUBLIC_URL`. Una variable vacía cuenta como no definida. */
export const network = (env: NodeJS.ProcessEnv): Network => ({
  port: Number(env.PORT || 3000),
  host: env.HOST || "127.0.0.1",
  publicUrl: env.PUBLIC_URL ? httpsUrl(env, "PUBLIC_URL") : undefined,
});

export function httpsUrl(env: NodeJS.ProcessEnv, name: string): URL {
  const url = URL.parse(env[name]!);
  if (url?.protocol !== "https:") throw new Error(`${name} debe ser una dirección https.`);
  return url;
}
