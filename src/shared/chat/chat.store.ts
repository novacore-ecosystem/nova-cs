import {
  chatStoreInitializer,
  type ChatGateway,
  type ChatStoreState,
} from "@novacore-ecosystem/frontend-foundation/chat";
import { create, type StoreApi, type UseBoundStore } from "zustand";

let _store: UseBoundStore<StoreApi<ChatStoreState>> | null = null;
let _self: string | null = null;

/** Participant id of the signed-in staff member, set once the session is known */
export function setChatSelf(participantId: string | null) {
  _self = participantId;
}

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
      selfParticipantId: () => _self,
    }));

  return _store;
}

export function resetChatStore() {
  _store = null;
}
