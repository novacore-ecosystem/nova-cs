import type { ChannelAccount } from "@/services/cs/cs.types";

export type TokenStatus =
  "needsAuthorization" | "missing" | "expired" | "connected";

export function tokenStatus(account: ChannelAccount, now: number): TokenStatus {
  if (account.needsReauthorization) return "needsAuthorization";
  if (!account.accessTokenExpiresAt) return "missing";

  const expiresAt = new Date(account.accessTokenExpiresAt).getTime();
  const isExpired = expiresAt <= now && !account.hasRefreshToken;
  if (isExpired) return "expired";

  return "connected";
}

export const TOKEN_TONE = {
  needsAuthorization: "destructive",
  missing: "warning",
  expired: "warning",
  connected: "success",
} as const;

/** Address the Zalo app calls; the gateway host comes from the deployment */
export function webhookUrl(tenantId: string): string {
  const gateway =
    process.env.NEXT_PUBLIC_GATEWAY_URL ?? "https://<gateway-address>";

  return `${gateway}/api/chat/webhooks/zalo/${tenantId}`;
}

export const WEBHOOK_EVENTS = [
  "user_send_text",
  "user_received_message",
  "user_seen_message",
] as const;
