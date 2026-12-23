import { describe, expect, it } from "vitest";

import type { ConversationService } from "@/services/cs/cs.service";
import type { Conversation } from "@/services/cs/cs.types";

import { createMockChatGateway } from "./chat.gateway";

function conversation(count: number): Conversation {
  return {
    id: "c1",
    visitor: "Lan",
    email: "",
    page: "/",
    status: "Open",
    assignee: "An",
    messages: Array.from({ length: count }, (_, i) => ({
      id: `m${i + 1}`,
      from: i % 2 === 0 ? "visitor" : "agent",
      author: "x",
      text: `t${i + 1}`,
      at: "2026-12-24T10:00:00Z",
    })),
    tags: [],
    notes: [],
    files: [],
    handoff: null,
    flagged: false,
    unread: 0,
    updatedAt: "",
  };
}

function gateway(count: number) {
  const service = {
    get: async () => conversation(count),
    reply: async () => conversation(count + 1),
  } as unknown as ConversationService;

  return createMockChatGateway(service, () => "An");
}

describe("mock chat gateway", () => {
  it("gives the newest page first and older pages by sequence", async () => {
    const g = gateway(100);

    const newest = await g.listMessages({ conversationId: "c1", limit: 40 });
    const older = await g.listMessages({
      conversationId: "c1",
      beforeSequence: newest[0]!.sequence,
      limit: 40,
    });

    expect(newest.map(x => x.sequence)[0]).toBe(61);
    expect(older.at(-1)?.sequence).toBe(60);
    expect(older).toHaveLength(40);
  });

  it("returns exactly the skipped range for a gap", async () => {
    const page = await gateway(20).listMessages({
      conversationId: "c1",
      afterSequence: 5,
      limit: 3,
    });

    expect(page.map(x => x.sequence)).toEqual([6, 7, 8]);
  });

  it("maps visitors to guests and sends the client id back", async () => {
    const g = gateway(2);
    const first = await g.listMessages({ conversationId: "c1", limit: 10 });
    const sent = await g.sendMessage({
      conversationId: "c1",
      clientMessageId: "cl-9",
      content: "hi",
    });

    expect(first[0]?.senderType).toBe("Guest");
    expect(first[1]?.senderType).toBe("User");
    expect(sent.clientMessageId).toBe("cl-9");
  });
});
