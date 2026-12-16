import { OAuthError, OAuthErrorCode, type OAuthTokenVerifier } from "@modelcontextprotocol/server";
import { createRemoteJWKSet, customFetch, errors, jwtVerify, type JWTPayload } from "jose";

const AUTHORITY = "https://login.microsoftonline.com";
const PERMISSION = "mcp.access";
const FABRIC_SCOPE = "https://api.fabric.microsoft.com/.default";

/** Control de acceso de un servidor con datos reales. */
export interface Access {
  /** Dirección pública del servidor MCP. */
  resource: URL;
  authorizationServer: string;
  /** Permiso que pide el cliente, con el nombre completo. */
  scope: string;
  /** Comprueba el token de la persona y deja en `extra.agentToken` el que sirve para el Data Agent. */
  verifier: OAuthTokenVerifier;
}

export interface EntraApp {
  tenantId: string;
  clientId: string;
  clientSecret: string;
}

/** Valida los tokens de Microsoft Entra y los canjea en nombre de la persona (on-behalf-of). No guarda ninguno. */
export function entraAccess({ tenantId, clientId, clientSecret }: EntraApp, resource: URL, fetch: typeof globalThis.fetch): Access {
  const issuer = `${AUTHORITY}/${tenantId}/v2.0`;
  const keys = createRemoteJWKSet(new URL(`${AUTHORITY}/${tenantId}/discovery/v2.0/keys`), { [customFetch]: fetch });

  async function validate(token: string): Promise<JWTPayload> {
    try {
      return (await jwtVerify(token, keys, { issuer, audience: clientId, algorithms: ["RS256"] })).payload;
    } catch (error) {
      // Si Entra no entrega sus claves, el fallo es del servidor y no del token.
      const unavailable = error instanceof errors.JWKSTimeout || (error as { code?: string }).code === "ERR_JOSE_GENERIC";
      if (error instanceof errors.JOSEError && !unavailable) throw new OAuthError(OAuthErrorCode.InvalidToken, "El token no es válido");
      throw error;
    }
  }

  async function exchange(assertion: string): Promise<string> {
    const response = await fetch(`${AUTHORITY}/${tenantId}/oauth2/v2.0/token`, {
      method: "POST",
      body: new URLSearchParams({
        grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
        client_id: clientId,
        client_secret: clientSecret,
        assertion,
        scope: FABRIC_SCOPE,
        requested_token_use: "on_behalf_of",
      }),
      signal: AbortSignal.timeout(10_000),
    });
    const body = await response.json().catch(() => ({})) as { access_token?: string; error?: string };
    if (response.ok && body.access_token) return body.access_token;
    // Falta el consentimiento de la persona o tiene que volver a iniciar sesión: con un 401, el cliente se lo pide.
    if (body.error === "interaction_required" || body.error === "invalid_grant") {
      throw new OAuthError(OAuthErrorCode.InvalidToken, "Hay que volver a iniciar sesión");
    }
    throw new Error(`Entra no ha canjeado el token: ${response.status} ${body.error ?? ""}`);
  }

  return {
    resource,
    authorizationServer: issuer,
    scope: `api://${clientId}/${PERMISSION}`,
    verifier: {
      async verifyAccessToken(token) {
        const { scp, azp, exp } = await validate(token);
        // `scp` solo existe si hay una persona detrás; un token de aplicación lleva `roles`.
        const scopes = typeof scp === "string" ? scp.split(" ") : [];
        if (!scopes.includes(PERMISSION)) throw new OAuthError(OAuthErrorCode.InsufficientScope, "Falta el permiso");
        return { token, clientId: String(azp), scopes, expiresAt: exp, extra: { agentToken: await exchange(token) } };
      },
    },
  };
}
