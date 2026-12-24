import { beforeEach, describe, expect, it, vi } from "vitest";

const handlers = new Map<string, (payload?: unknown) => void>();

vi.mock("@novacore-ecosystem/frontend-foundation", () => ({
  createRealtimeClient: () => ({
    subscribe: (name: string, handler: (payload?: unknown) => void) => {
      handlers.set(name, handler);

      return () => handlers.delete(name);
    },
    on: (name: string, handler: () => void) => {
      handlers.set(name, handler);

      return () => handlers.delete(name);
    },
    connect: async () => undefined,
    dispose: async () => undefined,
  }),
}));

import { connectChatHub } from "./chat.hub";

function setup() {
  const store = {
    timelines: { c1: {}, c2: {} },
    receive: vi.fn(),
    applyChange: vi.fn(),
    resync: vi.fn(),
  };
  const onListChanged = vi.fn();
  const stop = connectChatHub({
    url: "x",
    store: () => store as never,
    onListChanged,
  });

  return { store, onListChanged, stop };
}

beforeEach(() => handlers.clear());

describe("chat hub", () => {
  it("puts a live message in the store and reloads the lists", () => {
    const { store, onListChanged } = setup();

    handlers.get("message.received")!({ id: "m1" });

    expect(store.receive).toHaveBeenCalledWith({ id: "m1" });
    expect(onListChanged).toHaveBeenCalled();
  });

  it("applies the new state of a changed message", () => {
    const { store } = setup();

    handlers.get("message.changed")!({ id: "m1", status: "Recalled" });

    expect(store.applyChange).toHaveBeenCalled();
  });

  it("catches up every open conversation after a reconnect", () => {
    const { store } = setup();

    handlers.get("reconnected")!();

    expect(store.resync).toHaveBeenCalledTimes(2);
  });

  it("stops listening when it is torn down", () => {
    const { stop } = setup();

    stop();

    expect(handlers.size).toBe(0);
  });
});
