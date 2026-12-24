import { createRealtimeClient } from "@novacore-ecosystem/frontend-foundation";
import type {
  ChatMessage,
  ChatStoreState,
} from "@novacore-ecosystem/frontend-foundation/chat";

export interface ChatHubOptions {
  url: string;
  store: () => ChatStoreState;
  /** A conversation or the queue changed, lists should reload */
  onListChanged: () => void;
}

/**
 * Feeds the chat store from the chat hub. Live messages and the catch-up after a
 * lost connection go through the same store functions. Returns the disconnect.
 */
export function connectChatHub(options: ChatHubOptions): () => void {
  const client = createRealtimeClient({
    hubUrl: options.url,
    withCredentials: true,
  });

  const unsubscribe = [
    client.subscribe<ChatMessage>("message.received", message => {
      options.store().receive(message);
      options.onListChanged();
    }),
    client.subscribe<ChatMessage>("message.changed", message => {
      options.store().applyChange(message);
    }),
    client.subscribe("conversation.changed", options.onListChanged),
    client.subscribe("queue.changed", options.onListChanged),
    client.subscribe("transfer.changed", options.onListChanged),
    client.on("reconnected", () => {
      const state = options.store();
      for (const id of Object.keys(state.timelines)) void state.resync(id);
      options.onListChanged();
    }),
  ];

  void client.connect().catch(() => undefined);

  return () => {
    for (const off of unsubscribe) off();
    void client.dispose();
  };
}
