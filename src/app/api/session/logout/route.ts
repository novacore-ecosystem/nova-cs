import { type NextRequest } from "next/server";

import { appSession, cookieReader } from "@/shared/lib/server/session";

/** Revokes the refresh token and clears the session cookies */
export async function POST(request: NextRequest): Promise<Response> {
  const cookies = await appSession.signOut(
    cookieReader(request.cookies),
    request.headers);
  const response = Response.json({ success: true, data: {} });
  for (const cookie of cookies)
    response.headers.append("set-cookie", cookie);
  return response;
}
