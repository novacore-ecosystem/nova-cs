import type {
  ConversationService,
  MailService,
  RequestService,
  SupportAdminService,
} from "@/services/cs/cs.service";
import type {
  ContactRequest,
  Conversation,
  MailThread,
  Page,
  PageQuery,
  RequestCounts,
  RequestTab,
} from "@/services/cs/cs.types";
import { buildReport } from "@/services/cs/mock/analytics";
import { AGENTS } from "@/services/cs/mock/seed";

const VISITOR_REPLIES = [
  "Thanks, that helps a lot!",
  "Got it. Could you also check my last order?",
  "Perfect, one more question about delivery time.",
  "Okay, I will try that now.",
];
import { clone, delay, MockError, nowIso } from "@/services/mock/helpers";
import { getDb, mutateDb, nextId } from "@/services/mock/mock-db";

const TIME = /^\d{2}:\d{2}$/;
const DAY_MS = 86_400_000;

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

function threadOf(id: string): MailThread {
  const found = getDb().threads.find(t => t.id === id);
  if (!found) throw new MockError("NotFound", "Email not found");

  return found;
}

function paginate<T>(items: T[], query: PageQuery): Page<T> {
  const start = (query.pageNumber - 1) * query.pageSize;
  return {
    items: clone(items.slice(start, start + query.pageSize)),
    total: items.length,
    pageNumber: query.pageNumber,
    pageSize: query.pageSize,
  };
}

/** Transferred to this agent and not opened yet */
const isPendingHandoff = (c: Conversation, agent: string) =>
  c.handoff?.to === agent && !c.handoff.seen && c.status !== "Closed";

const matchesConversationTab = (
  c: Conversation,
  tab: string,
  agent: string,
) => {
  if (tab === "Handoffs") return isPendingHandoff(c, agent);
  if (tab === "Unassigned") return c.status === "Waiting";
  if (tab === "Mine") return c.assignee === agent && c.status !== "Closed";
  if (tab === "Open") return c.status !== "Closed";
  if (tab === "Closed") return c.status === "Closed";
  return c.flagged;
};

export const mockConversationService: ConversationService = {
  async list(tab, agent) {
    await delay();
    return clone(
      getDb()
        .conversations.filter(c => matchesConversationTab(c, tab, agent))
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    );
  },

  async counts(agent) {
    await delay(40, 100);
    const all = getDb().conversations;
    const count = (tab: string) =>
      all.filter(c => matchesConversationTab(c, tab, agent)).length;
    return {
      Handoffs: count("Handoffs"),
      Unassigned: count("Unassigned"),
      Mine: count("Mine"),
      Open: count("Open"),
      Closed: count("Closed"),
      Flagged: count("Flagged"),
    };
  },

  async get(id) {
    await delay(40, 100);
    return clone(conversationOf(id));
  },

  async markRead(id) {
    await delay(30, 80);
    return mutateDb(() => {
      const item = conversationOf(id);
      item.unread = 0;
      if (item.handoff) item.handoff.seen = true;
      return clone(item);
    });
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

  async transfer(id, request) {
    await delay(100, 200);
    return mutateDb(db => {
      const item = conversationOf(id);
      const to = request.to.trim();
      if (!to) throw new MockError("Agent", "Choose who takes over");
      if (item.status !== "Open" || item.assignee !== request.from)
        throw new MockError(
          "NotYours",
          "Accept the conversation to transfer it",
        );
      if (to === request.from)
        throw new MockError("Self", "Choose someone else");

      item.assignee = to;
      item.updatedAt = nowIso();
      item.handoff = {
        from: request.from,
        to,
        message: request.message?.trim() ?? "",
        at: item.updatedAt,
        seen: false,
      };
      item.messages.push({
        id: nextId(db, "msg"),
        from: "system",
        author: "System",
        text: `${request.from} transferred the conversation to ${to}`,
        at: item.updatedAt,
      });
      const message = request.message?.trim();
      if (message)
        item.notes.unshift({
          id: nextId(db, "note"),
          author: request.from,
          text: `Hand-off to ${to}: ${message}`,
          at: item.updatedAt,
        });
      return clone(item);
    });
  },

  async simulateVisitorReply(id) {
    await delay(1400, 2400);
    return mutateDb(db => {
      const item = conversationOf(id);
      if (item.status !== "Open") return clone(item);

      item.updatedAt = nowIso();
      item.messages.push({
        id: nextId(db, "msg"),
        from: "visitor",
        author: item.visitor,
        text: VISITOR_REPLIES[item.messages.length % VISITOR_REPLIES.length],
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

      if (item.handoff?.to === agent) item.handoff = null;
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

  async setTags(id, tags) {
    await delay(60, 120);
    return mutateDb(() => {
      const item = conversationOf(id);
      item.tags = [...new Set(tags.map(t => t.trim()).filter(Boolean))];
      return clone(item);
    });
  },

  async addNote(id, agent, text) {
    await delay(60, 120);
    return mutateDb(db => {
      const item = conversationOf(id);
      if (!text.trim()) throw new MockError("Empty", "Write a note first");

      item.notes.unshift({
        id: nextId(db, "note"),
        author: agent,
        text: text.trim(),
        at: nowIso(),
      });
      return clone(item);
    });
  },

  async toggleFlag(id) {
    await delay(40, 90);
    return mutateDb(() => {
      const item = conversationOf(id);
      item.flagged = !item.flagged;
      return clone(item);
    });
  },
};

const matchesRequestTab = (r: ContactRequest, tab: RequestTab) => {
  if (tab === "Unseen") return r.seenAt === null;
  if (tab === "Awaiting")
    return (
      r.replyRequired && r.replyState === "Pending" && r.status !== "Closed"
    );
  if (tab === "Replied") return r.replyState === "Replied";
  if (tab === "Closed") return r.status === "Closed";
  if (tab === "NoReply") return !r.replyRequired;
  return true;
};

export const mockRequestService: RequestService = {
  async search(query) {
    await delay();
    const term = query.search.trim().toLowerCase();
    const from = query.from ? Date.parse(`${query.from}T00:00:00`) : null;
    const to = query.to ? Date.parse(`${query.to}T00:00:00`) + DAY_MS : null;
    const matches = getDb()
      .requests.filter(r => {
        const time = Date.parse(r.receivedAt);
        const matchesAssignee =
          !query.assignee ||
          (query.assignee === "none"
            ? r.assignee === null
            : r.assignee === query.assignee);
        const matchesTerm =
          !term ||
          r.name.toLowerCase().includes(term) ||
          r.email.toLowerCase().includes(term) ||
          r.subject.toLowerCase().includes(term) ||
          r.message.toLowerCase().includes(term);
        return (
          matchesRequestTab(r, query.tab) &&
          matchesTerm &&
          (!query.form || r.formName === query.form) &&
          matchesAssignee &&
          (from === null || time >= from) &&
          (to === null || time < to)
        );
      })
      .sort((a, b) =>
        query.sort === "newest"
          ? b.receivedAt.localeCompare(a.receivedAt)
          : a.receivedAt.localeCompare(b.receivedAt),
      );
    return paginate(matches, query);
  },

  async counts() {
    await delay(40, 100);
    const all = getDb().requests;
    const count = (tab: RequestTab) =>
      all.filter(r => matchesRequestTab(r, tab)).length;
    const result: RequestCounts = {
      All: count("All"),
      Unseen: count("Unseen"),
      Awaiting: count("Awaiting"),
      Replied: count("Replied"),
      Closed: count("Closed"),
      NoReply: count("NoReply"),
    };
    return result;
  },

  async forms() {
    await delay(30, 80);
    return [...new Set(getDb().requests.map(r => r.formName))].sort();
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

  async bulk(ids, action, agent) {
    await delay(150, 300);
    return mutateDb(() => {
      for (const id of ids) {
        const item = requestOf(id);
        if (action === "seen") {
          item.seenAt ??= nowIso();
          item.seenBy ??= agent;
        }
        if (action === "assign") {
          item.assignee = agent;
          if (item.status === "New") item.status = "Assigned";
        }
        if (action === "close") item.status = "Closed";
      }
      return ids.length;
    });
  },
};

export const mockMailService: MailService = {
  async getMailbox() {
    await delay();
    return clone(getDb().mailbox);
  },

  async connect(address) {
    await delay(300, 600);
    return mutateDb(db => {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address))
        throw new MockError("Address", "Enter a valid email address");

      db.mailbox.connected = true;
      db.mailbox.address = address;
      return clone(db.mailbox);
    });
  },

  async disconnect() {
    await delay();
    return mutateDb(db => {
      db.mailbox.connected = false;
      return clone(db.mailbox);
    });
  },

  async counts() {
    await delay(40, 100);
    const threads = getDb().threads;
    const of = (folder: MailThread["folder"]) => {
      const inFolder = threads.filter(t => t.folder === folder);
      return {
        total: inFolder.length,
        unread: inFolder.filter(t => t.unread).length,
      };
    };
    return {
      Inbox: of("Inbox"),
      Sent: of("Sent"),
      Archive: of("Archive"),
      Spam: of("Spam"),
    };
  },

  async search(query) {
    await delay();
    const term = query.search.trim().toLowerCase();
    const matches = getDb()
      .threads.filter(
        t =>
          t.folder === query.folder &&
          (!query.unreadOnly || t.unread) &&
          (!term ||
            t.subject.toLowerCase().includes(term) ||
            t.from.toLowerCase().includes(term) ||
            t.snippet.toLowerCase().includes(term)),
      )
      .sort((a, b) => b.receivedAt.localeCompare(a.receivedAt));
    return paginate(matches, query);
  },

  async get(id) {
    await delay(40, 100);
    return clone(threadOf(id));
  },

  async markRead(id, read) {
    await delay(30, 80);
    return mutateDb(() => {
      const item = threadOf(id);
      item.unread = !read;
      return clone(item);
    });
  },

  async move(id, folder) {
    await delay(60, 140);
    return mutateDb(() => {
      const item = threadOf(id);
      item.folder = folder;
      return clone(item);
    });
  },

  async toggleStar(id) {
    await delay(30, 80);
    return mutateDb(() => {
      const item = threadOf(id);
      item.starred = !item.starred;
      return clone(item);
    });
  },

  async reply(id, text) {
    await delay(150, 300);
    return mutateDb(db => {
      const item = threadOf(id);
      if (!text.trim()) throw new MockError("Empty", "Write a reply first");

      item.messages.push({
        id: nextId(db, "mm"),
        from: db.mailbox.address,
        to: item.from,
        at: nowIso(),
        body: text.trim(),
        outgoing: true,
      });
      item.unread = false;
      return clone(item);
    });
  },
};

export const mockSupportAdminService: SupportAdminService = {
  async getOverview(agent) {
    await delay();
    const db = getDb();
    const waiting = db.conversations.filter(c => c.status === "Waiting");
    const dayAgo = Date.now() - DAY_MS;
    const unseen = db.requests
      .filter(r => r.seenAt === null)
      .sort((a, b) => b.receivedAt.localeCompare(a.receivedAt));
    const unreadMail = db.mailbox.connected
      ? db.threads.filter(t => t.folder === "Inbox" && t.unread)
      : [];
    const oldestWaiting = waiting
      .map(c => Date.parse(c.updatedAt))
      .sort((a, b) => a - b)[0];

    return {
      waiting: waiting.length,
      mine: db.conversations.filter(
        c => c.status === "Open" && c.assignee === agent,
      ).length,
      open: db.conversations.filter(c => c.status === "Open").length,
      newRequests: unseen.length,
      unreadMail: unreadMail.length,
      resolvedToday: db.conversations.filter(
        c => c.status === "Closed" && Date.parse(c.updatedAt) > dayAgo,
      ).length,
      avgFirstResponseSec: 94,
      longestWaitMin: oldestWaiting
        ? Math.round((Date.now() - oldestWaiting) / 60_000)
        : 0,
      attention: [
        ...waiting.slice(0, 3).map(c => ({
          id: c.id,
          kind: "chat" as const,
          title: c.visitor,
          detail: c.messages.at(-1)?.text ?? "",
          at: c.updatedAt,
          href: "/conversations",
        })),
        ...unseen.slice(0, 3).map(r => ({
          id: r.id,
          kind: "request" as const,
          title: r.subject,
          detail: `${r.name} · ${r.formName}`,
          at: r.receivedAt,
          href: "/requests",
        })),
        ...unreadMail.slice(0, 2).map(t => ({
          id: t.id,
          kind: "mail" as const,
          title: t.subject,
          detail: t.from,
          at: t.receivedAt,
          href: "/mailbox",
        })),
      ],
      team: AGENTS.map(name => ({
        agent: name,
        open: db.conversations.filter(
          c => c.status === "Open" && c.assignee === name,
        ).length,
      })),
    };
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
          "Opening time must be before closing time",
        );
      if (!/^#[0-9a-fA-F]{6}$/.test(settings.widget.color))
        throw new MockError("Color", "Use a color like #2563eb");

      db.settings = clone(settings);
      return clone(db.settings);
    });
  },

  async getAnalytics(query) {
    await delay(120, 260);
    return buildReport(query);
  },
};
