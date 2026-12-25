/** Notice codes the chat service writes into a thread, and their text keys */
const NOTICE_KEYS: Record<string, string> = {
  "channel.delivery-failed": "deliveryFailed",
  "channel.delivery-failed.reauthorize": "deliveryReauthorize",
  "channel.delivery-failed.rate-limited": "deliveryRateLimited",
  "channel.delivery-failed.outside-window": "deliveryOutsideWindow",
  "channel.delivery-failed.unreachable": "deliveryUnreachable",
  "channel.delivery-failed.invalid-message": "deliveryInvalidMessage",
  "channel.delivery-failed.quota": "deliveryQuota",
  "agent.joined": "agentJoined",
  "assignee.changed": "assigneeChanged",
  "group.created": "groupCreated",
  "member.added": "memberAdded",
  "member.left": "memberLeft",
  "member.removed": "memberRemoved",
  "owner.changed": "ownerChanged",
  "deputy.appointed": "deputyAppointed",
  "deputy.dismissed": "deputyDismissed",
  "contact.followed": "contactFollowed",
  "contact.unfollowed": "contactUnfollowed",
};

export interface ParsedNotice {
  /** Key under `chat.notice` */
  key: string;
  /** Channel name for channel notices, empty otherwise */
  channel: string;
}

/** Reads a system message as a notice; null when it is plain text */
export function parseNotice(content: string): ParsedNotice | null {
  const [code, subject = ""] = content.split(":", 2);
  const key = NOTICE_KEYS[code];
  if (!key) return null;

  const hasChannel = code.startsWith("channel.") || code.startsWith("contact.");

  return { key, channel: hasChannel ? subject : "" };
}
