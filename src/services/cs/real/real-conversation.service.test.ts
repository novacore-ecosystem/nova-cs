import { afterEach, describe, expect, it, vi } from "vitest";

import { createRealConversationService } from "./real-conversation.service";

const summary = (extra: Record<string, unknown> = {}) => ({
  id: "c1",
  status: "Queued",
  title: "Lan",
  contactId: null,
  assigneeId: null,
  reason: "/pricing",
  lastActivityAt: "2026-12-24T10:00:00Z",
  lastMessageSequence: 4,
  unreadCount: 2,
  ...extra,
});

function mockApi(routes: Record<string, unknown>) {
  const calls: { url: string; method: string; body?: string }[] = [];
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    calls.push({
      url,
      method: init?.method ?? "GET",
      body: init?.body as string | undefined,
    });
    const key = Object.keys(routes).find(x => url.includes(x));

    return new Response(
      JSON.stringify({ success: true, data: key ? routes[key] : null }),
      { status: 200 });
  });

  return calls;
}

const service = () => createRealConversationService({
  selfId: () => "u1",
  selfName: () => "Minh",
});

afterEach(() => vi.unstubAllGlobals());

describe("real conversation service", () => {
  it("lists the queue as waiting conversations", async () => {
    const calls = mockApi({
      "/admin/tags": [],
      "/admin/support/conversations?": {
        items: [summary()],
        totalCount: 1,
      },
    });

    const list = await service().list("Unassigned", "Minh");

    expect(calls.some(x => x.url.includes("status=Queued"))).toBe(true);
    expect(list[0]).toMatchObject({
      id: "c1",
      visitor: "Lan",
      status: "Waiting",
      unread: 2,
    });
  });

  it("counts every tab from the totals of the searches", async () => {
    mockApi({
      "/admin/support/transfers/mine": [],
      "/admin/support/conversations?": { items: [], totalCount: 3 },
    });

    const counts = await service().counts("Minh");

    expect(counts).toMatchObject({ Unassigned: 3, Mine: 3, Closed: 3 });
  });

  it("accepts a pending transfer instead of the conversation", async () => {
    const calls = mockApi({
      "/admin/tags": [],
      "/admin/support/conversations/c1": {
        conversation: summary({ status: "Open", assigneeId: "u0" }),
        notes: [],
        tagIds: [],
        transfers: [{
          id: "t1",
          conversationId: "c1",
          fromUserId: "u0",
          toUserId: "u1",
          status: "Pending",
          reason: "your language",
          requestedAt: "2026-12-24T10:00:00Z",
        }],
      },
    });

    const result = await service().accept("c1", "Minh");

    const accept = calls.find(x => x.method === "POST");
    expect(accept?.url).toContain("/transfers/t1/accept");
    expect(result.handoff?.message).toBe("your language");
  });

  it("keeps the author name when a note is added", async () => {
    const calls = mockApi({
      "/admin/tags": [],
      "/admin/support/conversations/c1": {
        conversation: summary(),
        notes: [],
        tagIds: [],
        transfers: [],
      },
    });

    await service().addNote("c1", "Minh", "call back");

    const note = calls.find(x => x.url.endsWith("/notes"));
    expect(JSON.parse(note!.body!)).toMatchObject({
      content: "call back",
      authorName: "Minh",
    });
  });
});
