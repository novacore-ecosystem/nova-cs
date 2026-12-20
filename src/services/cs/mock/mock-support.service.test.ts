import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  mockConversationService as chats,
  mockRequestService as requests,
  mockSupportAdminService as admin,
} from "@/services/cs/mock/mock-support.service";
import { resetDb } from "@/services/mock/mock-db";

vi.mock(
  "@/services/mock/helpers",
  async importOriginal => ({
    ...(await importOriginal<typeof import("@/services/mock/helpers")>()),
    delay: () => Promise.resolve(),
  }));

async function rejects(promise: Promise<unknown>) {
  return promise.then(
    () => null,
    (error: { code?: string }) => error.code ?? "error");
}

beforeEach(() => resetDb());

describe(
  "conversations",
  () => {
    it(
      "lets an agent accept a waiting chat and reply",
      async () => {
        const accepted = await chats.accept("conv-001", "Alex");
        expect(accepted.status).toBe("Open");
        const replied = await chats.reply(
          "conv-001",
          "Alex",
          "Yes, up to 5 users");
        expect(replied.messages.at(-1)?.from).toBe("agent");
      });

    it(
      "refuses a reply from an agent who has not accepted",
      async () => {
        expect(await rejects(chats.reply("conv-001", "Alex", "Hi"))).toBe(
          "NotYours",
        );
      });

    it(
      "refuses to take a chat another agent owns",
      async () => {
        expect(await rejects(chats.accept("conv-003", "Alex"))).toBe("Taken");
      });

    it(
      "refuses to accept a closed chat",
      async () => {
        expect(await rejects(chats.accept("conv-004", "Alex"))).toBe("Closed");
      });
  });

describe(
  "requests and settings",
  () => {
    it(
      "tracks seen state and keeps replies optional",
      async () => {
        const before = await admin.getOverview("Alex");
        const seen = await requests.markSeen("req-001", "Alex");
        expect(seen.seenBy).toBe("Alex");
        const after = await admin.getOverview("Alex");
        expect(after.newRequests).toBe(before.newRequests - 1);

        const list = await requests.list();
        const feedback = list.find(r => r.id === "req-004");
        expect(feedback?.replyRequired).toBe(false);
        expect(feedback?.replyState).toBe("NotRequired");
      });

    it(
      "marks a request as replied",
      async () => {
        const item = await requests.reply("req-001", "We will send a quote");
        expect(item.status).toBe("Replied");
      });

    it(
      "rejects opening hours that end before they start",
      async () => {
        const settings = await admin.getSettings();
        settings.hours[0] = { day: "Mon", open: true, from: "18:00", to: "09:00" };
        expect(await rejects(admin.saveSettings(settings))).toBe("Hours");
      });

    it(
      "counts the waiting queue in the overview",
      async () => {
        const stats = await admin.getOverview("Alex");
        expect(stats.waiting).toBe(2);
      });
  });
