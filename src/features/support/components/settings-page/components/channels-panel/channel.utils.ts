import type { ChannelAccount, ChannelKind } from "@/services/cs/cs.types";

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

export const CHANNEL_KINDS: readonly ChannelKind[] = ["Zalo", "Facebook"];

/** Path segment of the webhook address per channel */
const WEBHOOK_SEGMENT: Record<ChannelKind, string> = {
  Zalo: "zalo",
  Facebook: "facebook",
};

/** Address the channel app calls; the gateway host comes from the deployment */
export function webhookUrl(tenantId: string, channel: ChannelKind): string {
  const gateway =
    process.env.NEXT_PUBLIC_GATEWAY_URL ?? "https://<gateway-address>";

  return `${gateway}/api/chat/webhooks/${WEBHOOK_SEGMENT[channel]}/${tenantId}`;
}

export const WEBHOOK_EVENTS: Record<ChannelKind, readonly string[]> = {
  Zalo: ["user_send_text", "user_received_message", "user_seen_message"],
  Facebook: ["messages", "messaging_postbacks", "message_reads"],
};

/** Facebook has no refresh token; its page token is long lived */
export function hasRefreshToken(channel: ChannelKind): boolean {
  return channel === "Zalo";
}

/** Text key of a channel specific label; Zalo keeps the shared keys */
export function kindKey(channel: ChannelKind, key: string): string {
  return channel === "Zalo" ? `channels.${key}` : `channels.facebook.${key}`;
}
