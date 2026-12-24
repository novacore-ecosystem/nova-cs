import { chatCall } from "@/shared/chat/chat.http";

import type { ConversationService } from "../cs.service";
import type {
  Conversation,
  ConversationCounts,
  ConversationTab,
} from "../cs.types";

import {
  toConversation,
  toConversationFromRecord,
  type MapContext,
} from "./real-conversation.mapper";
import type {
  ApiContact,
  ApiConversationSummary,
  ApiPage,
  ApiSupportRecord,
  ApiTag,
  ApiTransfer,
} from "./real-conversation.types";

export interface RealConversationOptions {
  selfId: () => string | null;
  selfName: () => string;
}

const SUPPORT = "/admin/support/conversations";

function post(body?: unknown): RequestInit {
  return {
    method: "POST",
    body: body === undefined ? undefined : JSON.stringify(body),
  };
}

/** Conversation service over the support endpoints of the chat service */
export function createRealConversationService(
  options: RealConversationOptions,
): ConversationService {
  let tags: ApiTag[] | null = null;

  const loadTags = async () => {
    tags ??= await chatCall<ApiTag[]>("/admin/tags");

    return tags;
  };

  const context = async (email = ""): Promise<MapContext> => ({
    selfId: options.selfId(),
    selfName: options.selfName(),
    tags: new Map((await loadTags()).map(x => [x.id, x.name])),
    email,
  });

  const search = async (query: Record<string, string>) => {
    const params = new URLSearchParams({ pageSize: "50", ...query });
    const page = await chatCall<ApiPage<ApiConversationSummary>>(
      `${SUPPORT}?${params}`);

    return page;
  };

  const record = (id: string) =>
    chatCall<ApiSupportRecord>(`${SUPPORT}/${id}`);

  const get = async (id: string): Promise<Conversation> => {
    const support = await record(id);
    const contactId = support.conversation.contactId;
    const contact = contactId
      ? await chatCall<ApiContact>(`/admin/contacts/${contactId}`)
        .catch(() => null)
      : null;

    return toConversationFromRecord(
      support,
      await context(contact?.email ?? ""));
  };

  const mine = () => {
    const self = options.selfId();
    if (!self) throw new Error("Not signed in");

    return self;
  };

  const list = async (tab: ConversationTab): Promise<Conversation[]> => {
    const map = await context();

    if (tab === "Handoffs") {
      const transfers = await chatCall<ApiTransfer[]>(
        "/admin/support/transfers/mine");
      const pending = transfers.filter(x =>
        x.status === "Pending" && x.toUserId === map.selfId);

      return Promise.all(pending.map(x => get(x.conversationId)));
    }

    if (tab === "Flagged") return [];

    const query: Record<string, string> = tab === "Unassigned"
      ? { status: "Queued" }
      : tab === "Mine"
        ? { status: "Open", assigneeId: mine() }
        : tab === "Open"
          ? { status: "Open" }
          : { status: "Closed" };
    const page = await search(query);

    return page.items.map(x => toConversation(x, map));
  };

  const counts = async (): Promise<ConversationCounts> => {
    const [unassigned, own, open, closed, transfers] = await Promise.all([
      search({ status: "Queued", pageSize: "1" }),
      search({ status: "Open", assigneeId: mine(), pageSize: "1" }),
      search({ status: "Open", pageSize: "1" }),
      search({ status: "Closed", pageSize: "1" }),
      chatCall<ApiTransfer[]>("/admin/support/transfers/mine"),
    ]);
    const handoffs = transfers.filter(x =>
      x.status === "Pending" && x.toUserId === options.selfId()).length;

    return {
      Handoffs: handoffs,
      Unassigned: unassigned.totalCount,
      Mine: own.totalCount,
      Open: open.totalCount,
      Closed: closed.totalCount,
      Flagged: 0,
    };
  };

  return {
    list,
    counts,
    get,
    markRead: async id => {
      const support = await record(id);
      const sequence = support.conversation.lastMessageSequence;
      await chatCall<unknown>(`/conversations/${id}/read`, {
        method: "PUT",
        body: JSON.stringify({ sequence }),
      });

      return get(id);
    },
    accept: async id => {
      const support = await record(id);
      const transfer = support.transfers.find(x =>
        x.status === "Pending" && x.toUserId === options.selfId());
      await chatCall<unknown>(
        transfer
          ? `${SUPPORT}/${id}/transfers/${transfer.id}/accept`
          : `${SUPPORT}/${id}/accept`,
        post());

      return get(id);
    },
    transfer: async (id, request) => {
      await chatCall<unknown>(
        `${SUPPORT}/${id}/transfers`,
        post({ toUserId: request.to, reason: request.message }));

      return get(id);
    },
    reply: async (id, _agent, text) => {
      await chatCall<unknown>(`/conversations/${id}/messages`, post({
        clientMessageId: crypto.randomUUID(),
        type: "Text",
        content: text,
      }));

      return get(id);
    },
    close: async id => {
      await chatCall<unknown>(`${SUPPORT}/${id}/complete`, post());

      return get(id);
    },
    setTags: async (id, names) => {
      const all = await loadTags();
      const tagIds = all
        .filter(x => names.includes(x.name))
        .map(x => x.id);
      await chatCall<unknown>(`${SUPPORT}/${id}/tags`, {
        method: "PUT",
        body: JSON.stringify({ tagIds }),
      });

      return get(id);
    },
    addNote: async (id, agent, text) => {
      await chatCall<unknown>(`${SUPPORT}/${id}/notes`, post({
        content: text,
        isPinned: false,
        authorName: agent,
      }));

      return get(id);
    },
    // No flag concept in the chat service yet
    toggleFlag: id => get(id),
  };
}
