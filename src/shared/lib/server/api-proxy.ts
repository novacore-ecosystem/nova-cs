import { type NextRequest } from "next/server";

import { serverApiOrigin } from "@/shared/lib/env";
import { appSession, cookieReader, TENANT_KEY_COOKIE } from "./session";

const UPSTREAM_TIMEOUT_MS = 60_000;

/** Allow-list, not deny-list: nothing else the browser (or an intermediary) sent reaches the backend. */
const FORWARDED_REQUEST_HEADERS = [
  "accept",
  "accept-language",
  "authorization",
  "content-type",
  "if-match",
  "if-none-match",
  "user-agent",
  "x-app-key",
  "x-tenant-client-key",
];

/** `fetch` already decoded the body, so the upstream's encoding/length no longer describe what we send. */
const DROPPED_RESPONSE_HEADERS = new Set([
  "connection",
  "content-encoding",
  "content-length",
  "keep-alive",
  "transfer-encoding",
]);

/** Forwards `/api/*` to the same path on the configured backend; the destination never depends on request input. */
export async function proxyToBackend(request: NextRequest): Promise<Response> {
  const origin = serverApiOrigin();
  if (!origin)
    return Response.json(
      { success: false, message: "API proxy is not configured." },
      { status: 500 });

  const { pathname, search } = request.nextUrl;
  const headers = new Headers();
  for (const name of FORWARDED_REQUEST_HEADERS) {
    const value = request.headers.get(name);
    if (value !== null) headers.set(name, value);
  }

  const pickedKey = request.cookies.get(TENANT_KEY_COOKIE)?.value;
  if (pickedKey && !headers.has("x-tenant-client-key"))
    headers.set("x-tenant-client-key", decodeURIComponent(pickedKey));

  // Buffered so the call can be sent again after a token renewal
  const hasBody = request.method !== "GET" && request.method !== "HEAD";
  const body = hasBody ? await request.arrayBuffer() : undefined;

  const send = (accessToken?: string) => {
    const authorized = new Headers(headers);
    if (accessToken && !authorized.has("authorization"))
      authorized.set("authorization", `Bearer ${accessToken}`);

    return fetch(`${origin}${pathname}${search}`, {
      method: request.method,
      headers: authorized,
      body,
      redirect: "manual",
      cache: "no-store",
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
  };

  let upstream: Response;
  try {
    upstream = await appSession.run(
      cookieReader(request.cookies),
      request.headers,
      send);
  } catch (error) {
    console.error(`[api-proxy] fetch to ${origin}${pathname} failed`, error);
    return Response.json(
      { success: false, message: "Backend is unreachable." },
      { status: 502 });
  }

  const responseHeaders = new Headers();
  upstream.headers.forEach((value, name) => {
    if (name === "set-cookie" || DROPPED_RESPONSE_HEADERS.has(name)) return;

    responseHeaders.set(name, value);
  });
  for (const cookie of upstream.headers.getSetCookie())
    responseHeaders.append("set-cookie", cookie);

  return new Response(
    upstream.body,
    {
      status: upstream.status,
      statusText: upstream.statusText,
      headers: responseHeaders,
    });
}
