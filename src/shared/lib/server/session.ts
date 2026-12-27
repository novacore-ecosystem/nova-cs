import {
  createAppSession,
  type CookieReader,
} from "@novacore-ecosystem/frontend-next/session";

import { serverApiOrigin } from "@/shared/lib/env";

/** Cookie holding the client key of the tenant picked at sign-in; a public key, httpOnly all the same */
export const TENANT_KEY_COOKIE = "NovaCsSessionTenantKey";

/** Cookie holding the access token; httpOnly, so only server code reads it */
export const SESSION_COOKIE = "NovaCsSession";

export const appSession = createAppSession({
  gatewayUrl: serverApiOrigin(),
  authPath: "/api/accounts",
  sessionCookie: SESSION_COOKIE,
  refreshCookie: "NovaCsRefresh",
  tenantKeyCookie: TENANT_KEY_COOKIE,
  clientKey: process.env.TENANT_CLIENT_KEY,
  appCode: process.env.APP_CODE,
  secureCookies: process.env.NODE_ENV === "production",
});

export function cookieReader(jar: {
  get(name: string): { value: string } | undefined;
}): CookieReader {
  return name => jar.get(name)?.value;
}
