import {
  chatStoreInitializer,
  type ChatGateway,
  type ChatStoreState,
} from "@novacore-ecosystem/frontend-foundation/chat";
import { create, type StoreApi, type UseBoundStore } from "zustand";

import { getChatSelf, setChatIdentity } from "./chat.self";

let _store: UseBoundStore<StoreApi<ChatStoreState>> | null = null;

/**
 * The one chat store of the app. The gateway is chosen on first use; a different gateway
 * (switching mock and real) needs `resetChatStore` first.
 */
export function getChatStore(
  gateway: () => ChatGateway,
): UseBoundStore<StoreApi<ChatStoreState>> {
  _store ??= create<ChatStoreState>(
    chatStoreInitializer({
      gateway: gateway(),
      selfParticipantId: getChatSelf,
    }));

  return _store;
}

export function resetChatStore() {
  _store = null;
}

/** Demo data has no session, the agent name doubles as participant id */
export function setChatSelf(participantId: string | null) {
  setChatIdentity(participantId, participantId ?? "Staff");
}
