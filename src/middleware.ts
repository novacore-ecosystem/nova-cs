import { NextResponse, type NextRequest } from "next/server";

import { appSession } from "@/shared/lib/server/session";

/** Renews the session before a page renders */
export function middleware(request: NextRequest) {
  return appSession.middleware(
    request,
    ({ headers }) => NextResponse.next({ request: { headers } }));
}

export const config = {
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
