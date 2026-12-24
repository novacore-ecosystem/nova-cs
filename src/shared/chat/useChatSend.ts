"use client";

import { useCallback } from "react";

import { defaultChatGateway } from "./chat.defaults";
import { getChatStore } from "./chat.store";

/** Sends through the chat store: a draft shows at once and can be retried when it fails */
export function useChatSend(agent: string) {
  return useCallback(
    async (conversationId: string, text: string) => {
      const store = getChatStore(() => defaultChatGateway(() => agent));
      await store.getState().send(conversationId, text);
    },
    [agent]);
}
