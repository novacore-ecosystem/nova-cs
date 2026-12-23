import type {
  ChatGateway,
  ChatMessage,
  ChatReactionType,
} from "@novacore-ecosystem/frontend-foundation/chat";

import type { ConversationService } from "@/services/cs/cs.service";
import type { ChatMessage as MockMessage } from "@/services/cs/cs.types";

interface Envelope<T> {
  success: boolean;
  message?: string;
  data?: T;
}

const BASE = "/api/chat";

async function call<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(`${BASE}${path}`, {
    ...init,
    headers: { "content-type": "application/json", ...init?.headers },
  });
  const result = (await response
    .json()
    .catch(() => null)) as Envelope<T> | null;
  if (!response.ok || !result?.success)
    throw new Error(result?.message ?? "Request failed");

  return result.data as T;
}

/** Gateway over the chat service through the app proxy */
export function createRestChatGateway(): ChatGateway {
  return {
    listMessages: ({ conversationId, beforeSequence, afterSequence, limit }) => {
      const query = new URLSearchParams({ limit: String(limit) });
      if (beforeSequence !== undefined)
        query.set("beforeSequence", String(beforeSequence));
      if (afterSequence !== undefined)
        query.set("afterSequence", String(afterSequence));

      return call<ChatMessage[]>(
        `/conversations/${conversationId}/messages?${query}`);
    },
    sendMessage: ({ conversationId, clientMessageId, content }) =>
      call<ChatMessage>(`/conversations/${conversationId}/messages`, {
        method: "POST",
        body: JSON.stringify({ clientMessageId, type: "Text", content }),
      }),
    recallMessage: async messageId => {
      await call<unknown>(`/messages/${messageId}/recall`, { method: "POST" });
    },
    react: async (messageId, type: ChatReactionType | null) => {
      if (type === null) {
        await call<unknown>(`/messages/${messageId}/reaction`, {
          method: "DELETE",
        });

        return;
      }

      await call<unknown>(`/messages/${messageId}/reaction`, {
        method: "PUT",
        body: JSON.stringify({ type }),
      });
    },
  };
}

export function toChatMessage(
  conversationId: string,
  message: MockMessage,
  index: number,
): ChatMessage {
  const senderType = message.from === "visitor"
    ? "Guest"
    : message.from === "agent"
      ? "User"
      : "System";

  return {
    id: message.id,
    conversationId,
    sequence: index + 1,
    senderId: null,
    senderType,
    clientMessageId: message.id,
    type: message.from === "system" ? "System" : "Text",
    content: message.text,
    status: "Active",
    createdAt: message.at,
    attachments: [],
    reactions: [],
  };
}

/** Gateway over the in-memory demo conversations */
export function createMockChatGateway(
  conversations: ConversationService,
  agent: () => string,
): ChatGateway {
  const read = async (conversationId: string) => {
    const conversation = await conversations.get(conversationId);

    return conversation.messages.map((x, i) =>
      toChatMessage(conversationId, x, i));
  };

  return {
    listMessages: async ({ conversationId, beforeSequence, afterSequence, limit }) => {
      const all = await read(conversationId);
      const filtered = all.filter(x =>
        (beforeSequence === undefined || x.sequence < beforeSequence)
        && (afterSequence === undefined || x.sequence > afterSequence));

      return afterSequence === undefined
        ? filtered.slice(-limit)
        : filtered.slice(0, limit);
    },
    sendMessage: async ({ conversationId, clientMessageId, content }) => {
      const updated = await conversations.reply(
        conversationId,
        agent(),
        content);
      const last = updated.messages.length - 1;

      return {
        ...toChatMessage(conversationId, updated.messages[last]!, last),
        clientMessageId,
      };
    },
    recallMessage: async () => undefined,
    react: async () => undefined,
  };
}
