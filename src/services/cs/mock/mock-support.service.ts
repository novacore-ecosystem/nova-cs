import type {
  ConversationService,
  RequestService,
  SupportAdminService,
} from "@/services/cs/cs.service";
import type { ContactRequest, Conversation } from "@/services/cs/cs.types";
import { clone, delay, MockError, nowIso } from "@/services/mock/helpers";
import { getDb, mutateDb, nextId } from "@/services/mock/mock-db";

const TIME = /^\d{2}:\d{2}$/;

function conversationOf(id: string): Conversation {
  const found = getDb().conversations.find(c => c.id === id);
  if (!found) throw new MockError("NotFound", "Conversation not found");

  return found;
}

function requestOf(id: string): ContactRequest {
  const found = getDb().requests.find(r => r.id === id);
  if (!found) throw new MockError("NotFound", "Request not found");

  return found;
}

export const mockConversationService: ConversationService = {
  async list() {
    await delay();
    return clone(getDb().conversations).sort((a, b) =>
      b.updatedAt.localeCompare(a.updatedAt),
    );
  },

  async accept(id, agent) {
    await delay(100, 200);
    return mutateDb(db => {
      const item = conversationOf(id);
      if (item.status === "Closed")
        throw new MockError("Closed", "This conversation is closed");
      if (item.assignee && item.assignee !== agent)
        throw new MockError("Taken", `${item.assignee} already took this one`);

      item.status = "Open";
      item.assignee = agent;
      item.updatedAt = nowIso();
      item.messages.push({
        id: nextId(db, "msg"),
        from: "system",
        author: "System",
        text: `${agent} joined the conversation`,
        at: item.updatedAt,
      });
      return clone(item);
    });
  },

  async transfer(id, to) {
    await delay(100, 200);
    return mutateDb(db => {
      const item = conversationOf(id);
      if (!to.trim()) throw new MockError("Agent", "Choose who takes over");

      item.assignee = to;
      item.updatedAt = nowIso();
      item.messages.push({
        id: nextId(db, "msg"),
        from: "system",
        author: "System",
        text: `Transferred to ${to}`,
        at: item.updatedAt,
      });
      return clone(item);
    });
  },

  async reply(id, agent, text) {
    await delay(100, 250);
    return mutateDb(db => {
      const item = conversationOf(id);
      if (!text.trim()) throw new MockError("Empty", "Write a message first");
      if (item.status !== "Open" || item.assignee !== agent)
        throw new MockError("NotYours", "Accept the conversation to reply");

      item.updatedAt = nowIso();
      item.messages.push({
        id: nextId(db, "msg"),
        from: "agent",
        author: agent,
        text: text.trim(),
        at: item.updatedAt,
      });
      return clone(item);
    });
  },

  async close(id) {
    await delay(100, 200);
    return mutateDb(() => {
      const item = conversationOf(id);
      item.status = "Closed";
      item.updatedAt = nowIso();
      return clone(item);
    });
  },
};

export const mockRequestService: RequestService = {
  async list() {
    await delay();
    return clone(getDb().requests).sort((a, b) =>
      b.receivedAt.localeCompare(a.receivedAt),
    );
  },

  async markSeen(id, agent) {
    await delay(60, 120);
    return mutateDb(() => {
      const item = requestOf(id);
      item.seenAt ??= nowIso();
      item.seenBy ??= agent;
      return clone(item);
    });
  },

  async assign(id, agent) {
    await delay(100, 200);
    return mutateDb(() => {
      const item = requestOf(id);
      item.assignee = agent;
      if (item.status === "New") item.status = "Assigned";
      return clone(item);
    });
  },

  async reply(id, text) {
    await delay(150, 300);
    return mutateDb(() => {
      const item = requestOf(id);
      if (!text.trim()) throw new MockError("Empty", "Write a reply first");

      item.reply = text.trim();
      item.status = "Replied";
      item.replyState = "Replied";
      item.seenAt ??= nowIso();
      return clone(item);
    });
  },

  async close(id) {
    await delay(100, 200);
    return mutateDb(() => {
      const item = requestOf(id);
      item.status = "Closed";
      return clone(item);
    });
  },
};

export const mockSupportAdminService: SupportAdminService = {
  async getOverview(agent) {
    await delay();
    const db = getDb();
    return {
      waiting: db.conversations.filter(c => c.status === "Waiting").length,
      mine: db.conversations.filter(
        c => c.status === "Open" && c.assignee === agent,
      ).length,
      open: db.conversations.filter(c => c.status === "Open").length,
      newRequests: db.requests.filter(r => r.seenAt === null).length,
      unreadMail: db.mailbox.connected
        ? db.mailbox.threads.filter(t => t.unread).length
        : 0,
    };
  },

  async getMailbox() {
    await delay();
    return clone(getDb().mailbox);
  },

  async connectMailbox(address) {
    await delay(300, 600);
    return mutateDb(db => {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address))
        throw new MockError("Address", "Enter a valid email address");

      db.mailbox.connected = true;
      db.mailbox.address = address;
      return clone(db.mailbox);
    });
  },

  async disconnectMailbox() {
    await delay();
    return mutateDb(db => {
      db.mailbox.connected = false;
      return clone(db.mailbox);
    });
  },

  async getSettings() {
    await delay();
    return clone(getDb().settings);
  },

  async saveSettings(settings) {
    await delay(150, 300);
    return mutateDb(db => {
      const badTime = settings.hours.some(
        h =>
          h.open && (!TIME.test(h.from) || !TIME.test(h.to) || h.from >= h.to),
      );
      if (badTime)
        throw new MockError(
          "Hours",
          "Opening time must be before closing time");
      if (!/^#[0-9a-fA-F]{6}$/.test(settings.widget.color))
        throw new MockError("Color", "Use a color like #2563eb");

      db.settings = clone(settings);
      return clone(db.settings);
    });
  },

  async getAnalytics() {
    await delay();
    return clone(getDb().analytics);
  },
};
