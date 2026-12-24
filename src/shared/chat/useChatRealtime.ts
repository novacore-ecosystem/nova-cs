"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";

import { useSessionUser } from "@/shared/auth";
import { keys } from "@/shared/lib/query/keys";

import { connectChatHub } from "./chat.hub";
import { defaultChatGateway } from "./chat.defaults";
import { setChatIdentity } from "./chat.self";
import { getChatStore } from "./chat.store";

const HUB_URL =
  process.env.NEXT_PUBLIC_CHAT_HUB_URL ?? "http://localhost:5000/hubs/chat";

/** Keeps the chat store live while the workspace is open; no-op with demo data */
export function useChatRealtime() {
  const user = useSessionUser();
  const client = useQueryClient();
  const isReal = process.env.NEXT_PUBLIC_CHAT_API === "real";
  const userId = user.id;
  const userName = user.name;

  useEffect(() => {
    if (!isReal || !userId) return;

    setChatIdentity(userId, userName);
    const store = getChatStore(() => defaultChatGateway(() => userName));

    return connectChatHub({
      url: HUB_URL,
      store: () => store.getState(),
      onListChanged: () => {
        void client.invalidateQueries({ queryKey: keys.conversations });
        void client.invalidateQueries({ queryKey: keys.overview });
      },
    });
  }, [client, isReal, userId, userName]);
}
