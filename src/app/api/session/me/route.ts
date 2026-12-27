import { type NextRequest } from "next/server";

import { userFromToken } from "@/shared/auth/server/account-auth.adapter";
import { getServerSession } from "@/shared/auth/server/get-server-session";
import { appSession, cookieReader } from "@/shared/lib/server/session";

/** Session probe: the user while signed in, renewing an expired access token */
export async function GET(request: NextRequest): Promise<Response> {
  const session = await appSession.resolve(
    cookieReader(request.cookies),
    request.headers);
  // The request still carries the old cookies right after a renewal
  const user = session.isRenewed
    ? userFromToken(session.accessToken as string)
    : await getServerSession();
  const response = user
    ? Response.json({ success: true, data: user })
    : Response.json({ success: false }, { status: 401 });
  for (const cookie of session.cookies)
    response.headers.append("set-cookie", cookie);
  return response;
}
