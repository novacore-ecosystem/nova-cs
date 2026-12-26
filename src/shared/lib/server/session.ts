/** Cookie holding the session; httpOnly, so only server code reads it */
export const SESSION_COOKIE = "NovaCsSession";

/** Reads the `exp` claim (ms epoch) without verifying; the gateway verifies */
export function tokenExpiry(token: string): number | null {
  const payload = token.split(".")[1];
  if (!payload) return null;

  try {
    const json = Buffer.from(
      payload.replace(/-/g, "+").replace(/_/g, "/"),
      "base64").toString("utf8");
    const exp = (JSON.parse(json) as { exp?: number }).exp;
    return typeof exp === "number" ? exp * 1000 : null;
  } catch {
    return null;
  }
}

export function sessionCookie(value: string, expiresAt: number | null): string {
  return [
    `${SESSION_COOKIE}=${value}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    process.env.NODE_ENV === "production" ? "Secure" : "",
    expiresAt ? `Expires=${new Date(expiresAt).toUTCString()}` : "",
  ]
    .filter(Boolean)
    .join("; ");
}

export const CLEAR_SESSION_COOKIE = `${SESSION_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;

/** Cookie holding the client key of the tenant picked at sign-in; public, httpOnly all the same */
export const TENANT_KEY_COOKIE = `${SESSION_COOKIE}TenantKey`;

export function tenantKeyCookie(value: string, expiresAt: number | null): string {
  return [
    `${TENANT_KEY_COOKIE}=${encodeURIComponent(value)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    process.env.NODE_ENV === "production" ? "Secure" : "",
    expiresAt ? `Expires=${new Date(expiresAt).toUTCString()}` : "",
  ]
    .filter(Boolean)
    .join("; ");
}

export const CLEAR_TENANT_KEY_COOKIE = `${TENANT_KEY_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
