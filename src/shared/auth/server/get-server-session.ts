import { cookies } from "next/headers";

import type { SessionUser } from "@/shared/auth/session.types";
import { decodeMockSession } from "./mock-auth.adapter";
import { userFromToken } from "./account-auth.adapter";
import { resolveAuthMode } from "@/shared/lib/env";
import { SESSION_COOKIE } from "@/shared/lib/server/session";

/** Current user from the httpOnly cookie, or null for a guest */
export async function getServerSession(): Promise<SessionUser | null> {
  const value = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!value) return null;

  if (resolveAuthMode() === "mock") return decodeMockSession(value);

  // The cookie expires with the token, so a present one is live
  return userFromToken(value);
}
