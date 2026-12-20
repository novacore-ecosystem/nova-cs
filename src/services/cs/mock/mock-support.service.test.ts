import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  mockConversationService as chats,
  mockMailService as mail,
  mockRequestService as requests,
  mockSupportAdminService as admin,
} from "@/services/cs/mock/mock-support.service";
import type { RequestQuery } from "@/services/cs/cs.types";
import { resetDb } from "@/services/mock/mock-db";

vi.mock("@/services/mock/helpers", async importOriginal => ({
  ...(await importOriginal<typeof import("@/services/mock/helpers")>()),
  delay: () => Promise.resolve(),
}));

async function rejects(promise: Promise<unknown>) {
  return promise.then(
    () => null,
    (error: { code?: string }) => error.code ?? "error",
  );
}

const ALL_REQUESTS: RequestQuery = {
  tab: "All",
  search: "",
  form: "",
  assignee: "",
  from: "",
  to: "",
  sort: "newest",
  pageNumber: 1,
  pageSize: 20,
};

beforeEach(() => resetDb());

describe("conversations", () => {
  it("lets an agent accept a waiting chat and reply", async () => {
    const accepted = await chats.accept("conv-001", "Alex");
    expect(accepted.status).toBe("Open");
    const replied = await chats.reply("conv-001", "Alex", "Yes, up to 5 users");
    expect(replied.messages.at(-1)?.from).toBe("agent");
  });

  it("refuses a reply from an agent who has not accepted", async () => {
    expect(await rejects(chats.reply("conv-001", "Alex", "Hi"))).toBe(
      "NotYours",
    );
  });

  it("refuses to take a chat another agent owns", async () => {
    expect(await rejects(chats.accept("conv-003", "Alex"))).toBe("Taken");
  });

  it("refuses to accept a closed chat", async () => {
    expect(await rejects(chats.accept("conv-004", "Alex"))).toBe("Closed");
  });
});

describe("requests and settings", () => {
  it("tracks seen state and keeps replies optional", async () => {
    const before = await admin.getOverview("Alex");
    const seen = await requests.markSeen("req-001", "Alex");
    expect(seen.seenBy).toBe("Alex");
    const after = await admin.getOverview("Alex");
    expect(after.newRequests).toBe(before.newRequests - 1);

    const list = await requests.search({
      ...ALL_REQUESTS,
      search: "Great service",
    });
    const feedback = list.items.find(r => r.id === "req-004");
    expect(feedback?.replyRequired).toBe(false);
    expect(feedback?.replyState).toBe("NotRequired");
  });

  it("marks a request as replied", async () => {
    const item = await requests.reply("req-001", "We will send a quote");
    expect(item.status).toBe("Replied");
  });

  it("rejects opening hours that end before they start", async () => {
    const settings = await admin.getSettings();
    settings.hours[0] = { day: "Mon", open: true, from: "18:00", to: "09:00" };
    expect(await rejects(admin.saveSettings(settings))).toBe("Hours");
  });

  it("counts the waiting queue in the overview", async () => {
    const stats = await admin.getOverview("Alex");
    expect(stats.waiting).toBe(3);
  });
});

describe("conversation tabs", () => {
  it("counts every tab for the agent", async () => {
    const counts = await chats.counts("Leo Nguyen");
    expect(counts.Unassigned).toBe(3);
    expect(counts.Mine).toBe(2);
    expect(counts.Closed).toBeGreaterThan(0);
    expect(counts.Flagged).toBe(1);
  });

  it("keeps tags unique and notes for the team", async () => {
    const tagged = await chats.setTags("conv-001", ["vip", "vip", " "]);
    expect(tagged.tags).toEqual(["vip"]);
    const noted = await chats.addNote("conv-001", "Alex", "Call back");
    expect(noted.notes[0]?.text).toBe("Call back");
  });

  it("clears the unread counter when opened", async () => {
    const read = await chats.markRead("conv-002");
    expect(read.unread).toBe(0);
  });
});

describe("requests at volume", () => {
  it("pages a long history and reports the total", async () => {
    const first = await requests.search({ ...ALL_REQUESTS, pageSize: 10 });
    const counts = await requests.counts();
    expect(first.items).toHaveLength(10);
    expect(first.total).toBe(counts.All);
    expect(counts.All).toBeGreaterThan(100);
  });

  it("filters by tab, form and date range", async () => {
    const unseen = await requests.search({ ...ALL_REQUESTS, tab: "Unseen" });
    expect(unseen.items.every(r => r.seenAt === null)).toBe(true);

    const quotes = await requests.search({
      ...ALL_REQUESTS,
      form: "Quote request",
      pageSize: 100,
    });
    expect(quotes.items.every(r => r.formName === "Quote request")).toBe(true);

    const future = await requests.search({
      ...ALL_REQUESTS,
      from: "2999-01-01",
    });
    expect(future.total).toBe(0);
  });

  it("applies a bulk action to every selected request", async () => {
    const done = await requests.bulk(["req-001", "req-004"], "seen", "Alex");
    expect(done).toBe(2);
    const unseen = await requests.search({ ...ALL_REQUESTS, tab: "Unseen" });
    expect(unseen.items.some(r => r.id === "req-001")).toBe(false);
  });
});

describe("mail and analytics", () => {
  it("moves a thread between folders and tracks unread", async () => {
    const before = await mail.counts();
    const page = await mail.search({
      folder: "Inbox",
      search: "",
      unreadOnly: true,
      pageNumber: 1,
      pageSize: 5,
    });
    const first = page.items[0]!;
    await mail.markRead(first.id, true);
    const moved = await mail.move(first.id, "Archive");
    const after = await mail.counts();
    expect(moved.folder).toBe("Archive");
    expect(after.Inbox.unread).toBe(before.Inbox.unread - 1);
    expect(after.Archive.total).toBe(before.Archive.total + 1);
  });

  it("builds a stable report for each period size", async () => {
    const week = await admin.getAnalytics({
      granularity: "week",
      anchor: "2026-12-16",
    });
    const again = await admin.getAnalytics({
      granularity: "week",
      anchor: "2026-12-16",
    });
    expect(week.points).toHaveLength(7);
    expect(again).toEqual(week);

    const day = await admin.getAnalytics({
      granularity: "day",
      anchor: "2026-12-16",
    });
    const year = await admin.getAnalytics({
      granularity: "year",
      anchor: "2026-12-16",
    });
    expect(day.points).toHaveLength(24);
    expect(year.points).toHaveLength(12);
    expect(year.kpis[0]!.value).toBeGreaterThan(week.kpis[0]!.value);
  });
});

describe("conversation transfer", () => {
  it("needs an accepted chat and keeps the hand-off message as a note", async () => {
    const before = await rejects(
      chats.transfer("conv-001", { to: "Sam", from: "Alex" }),
    );
    expect(before).toBe("NotYours");

    await chats.accept("conv-001", "Alex");
    const moved = await chats.transfer("conv-001", {
      to: "Sam",
      from: "Alex",
      message: "Billing question",
    });

    expect(moved.assignee).toBe("Sam");
    expect(moved.status).toBe("Open");
    expect(moved.notes[0].text).toContain("Billing question");
  });

  it("refuses to transfer to the same agent", async () => {
    await chats.accept("conv-001", "Alex");
    const code = await rejects(
      chats.transfer("conv-001", { to: "Alex", from: "Alex" }),
    );
    expect(code).toBe("Self");
  });
});

describe("conversation handoff", () => {
  it("counts a transferred chat for the new owner until it is opened", async () => {
    await chats.accept("conv-001", "Alex");
    await chats.transfer("conv-001", {
      to: "Sam",
      from: "Alex",
      message: "Needs a quote",
    });

    const pending = await chats.list("Handoffs", "Sam");
    expect(pending.map(c => c.id)).toContain("conv-001");
    expect(pending[0].handoff?.from).toBe("Alex");
    expect((await chats.counts("Sam")).Handoffs).toBeGreaterThan(0);

    await chats.markRead("conv-001");
    const after = await chats.list("Handoffs", "Sam");
    expect(after.map(c => c.id)).not.toContain("conv-001");
  });

  it("clears the handoff once the new owner replies", async () => {
    await chats.accept("conv-001", "Alex");
    await chats.transfer("conv-001", { to: "Sam", from: "Alex" });
    const replied = await chats.reply("conv-001", "Sam", "Hello");

    expect(replied.handoff).toBeNull();
  });
});
