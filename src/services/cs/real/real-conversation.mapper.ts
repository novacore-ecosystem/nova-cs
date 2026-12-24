import type {
  Conversation,
  ConversationStatus,
  Handoff,
} from "../cs.types";

import type {
  ApiConversationStatus,
  ApiConversationSummary,
  ApiSupportRecord,
} from "./real-conversation.types";

const STATUS: Record<ApiConversationStatus, ConversationStatus> = {
  Queued: "Waiting",
  Open: "Open",
  Closed: "Closed",
};

export function toStatus(status: ApiConversationStatus): ConversationStatus {
  return STATUS[status];
}

export interface MapContext {
  selfId: string | null;
  selfName: string;
  /** Tag id to name */
  tags: Map<string, string>;
  email: string;
}

function assigneeName(id: string | null, context: MapContext) {
  if (!id) return null;

  return id === context.selfId ? context.selfName : "Staff";
}

/** Summary row of the list; messages, notes and tags arrive with the record */
export function toConversation(
  summary: ApiConversationSummary,
  context: MapContext,
): Conversation {
  return {
    id: summary.id,
    visitor: summary.title || "Guest",
    email: context.email,
    page: summary.reason,
    status: toStatus(summary.status),
    assignee: assigneeName(summary.assigneeId, context),
    messages: [],
    tags: [],
    notes: [],
    files: [],
    handoff: null,
    flagged: false,
    unread: summary.unreadCount,
    updatedAt: summary.lastActivityAt,
  };
}

export function toConversationFromRecord(
  record: ApiSupportRecord,
  context: MapContext,
): Conversation {
  const base = toConversation(record.conversation, context);
  const pending = record.transfers.find(x =>
    x.status === "Pending" && x.toUserId === context.selfId);
  const handoff: Handoff | null = pending
    ? {
        from: "Staff",
        to: context.selfName,
        message: pending.reason,
        at: pending.requestedAt,
        seen: false,
      }
    : null;

  return {
    ...base,
    handoff,
    tags: record.tagIds
      .map(x => context.tags.get(x))
      .filter((x): x is string => !!x),
    notes: record.notes.map(x => ({
      id: x.id,
      author: x.authorName,
      text: x.content,
      at: x.createdAt,
    })),
  };
}
