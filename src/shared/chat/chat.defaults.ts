import type { ChatGateway } from "@novacore-ecosystem/frontend-foundation/chat";

import { getServices } from "@/services/registry";

import { createMockChatGateway, createRestChatGateway } from "./chat.gateway";

/** Real chat service when NEXT_PUBLIC_CHAT_API is "real", the demo data otherwise */
export function defaultChatGateway(agent: () => string): ChatGateway {
  return process.env.NEXT_PUBLIC_CHAT_API === "real"
    ? createRestChatGateway()
    : createMockChatGateway(getServices().conversations, agent);
}
