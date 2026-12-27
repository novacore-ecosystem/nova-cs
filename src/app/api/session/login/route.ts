import { type NextRequest } from "next/server";

import {
  encodeMockSession,
  mockLogin,
} from "@/shared/auth/server/mock-auth.adapter";
import { accountLogin } from "@/shared/auth/server/account-auth.adapter";
import { resolveAuthMode, serverEnv } from "@/shared/lib/env";
import { appSession } from "@/shared/lib/server/session";

interface LoginBody {
  username?: string;
  password?: string;
  tenantClientKey?: string;
}

const failure = (message: string, status: number) =>
  Response.json({ success: false, message }, { status });

/** Signs in and stores the session in an httpOnly cookie; no token reaches the browser */
export async function POST(request: NextRequest): Promise<Response> {
  const body = (await request.json().catch(() => null)) as LoginBody | null;
  const username = body?.username ?? "";
  const password = body?.password ?? "";
  if (!username || !password)
    return failure("Enter username and password", 400);

  if (resolveAuthMode() === "mock") {
    const user = mockLogin(username, password);
    if (!user) return failure("Unknown demo account", 401);

    return signedIn({
      accessToken: encodeMockSession(user),
      accessTokenExpiresAt: new Date(Date.now() + 8 * 3600_000).toISOString(),
    });
  }

  const pickedKey = serverEnv.tenantClientKey()
    ? ""
    : (body?.tenantClientKey ?? "").trim();
  const result = await accountLogin(username, password, pickedKey || undefined);
  if ("error" in result) return failure(result.error, result.status);

  return signedIn(result.data, pickedKey);
}

function signedIn(data: unknown, tenantKey?: string): Response {
  const cookies = appSession.signIn(data, tenantKey);
  if (!cookies) return failure("Sign in failed", 401);

  const response = Response.json({ success: true, data: {} });
  for (const cookie of cookies)
    response.headers.append("set-cookie", cookie);
  return response;
}
