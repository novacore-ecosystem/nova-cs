import { seededRandom } from "@/services/mock/helpers";
import type {
  AnalyticsSummary,
  ContactRequest,
  Conversation,
  MailThread,
  SupportSettings,
} from "@/services/cs/cs.types";

const minutesAgo = (m: number) =>
  new Date(Date.now() - m * 60_000).toISOString();

export function seedConversations(): Conversation[] {
  return [
    {
      id: "conv-001",
      visitor: "Guest 4821",
      email: "",
      page: "/pricing",
      status: "Waiting",
      assignee: null,
      updatedAt: minutesAgo(3),
      messages: [
        {
          id: "m1",
          from: "visitor",
          author: "Guest 4821",
          text: "Hi, does the Pro plan include more than one user?",
          at: minutesAgo(3),
        },
      ],
    },
    {
      id: "conv-002",
      visitor: "Linh Pham",
      email: "linh@example.com",
      page: "/products/oak-desk",
      status: "Waiting",
      assignee: null,
      updatedAt: minutesAgo(9),
      messages: [
        {
          id: "m1",
          from: "visitor",
          author: "Linh Pham",
          text: "Is the oak desk available in 160 cm?",
          at: minutesAgo(9),
        },
      ],
    },
    {
      id: "conv-003",
      visitor: "Marco Silva",
      email: "marco@example.com",
      page: "/contact",
      status: "Open",
      assignee: "Dana Lee",
      updatedAt: minutesAgo(21),
      messages: [
        {
          id: "m1",
          from: "visitor",
          author: "Marco Silva",
          text: "My order has not arrived yet.",
          at: minutesAgo(40),
        },
        {
          id: "m2",
          from: "agent",
          author: "Dana Lee",
          text: "Sorry about that, let me check the tracking for you.",
          at: minutesAgo(21),
        },
      ],
    },
    {
      id: "conv-004",
      visitor: "Guest 1107",
      email: "",
      page: "/",
      status: "Closed",
      assignee: "Dana Lee",
      updatedAt: minutesAgo(300),
      messages: [
        {
          id: "m1",
          from: "visitor",
          author: "Guest 1107",
          text: "Where can I find your return policy?",
          at: minutesAgo(310),
        },
        {
          id: "m2",
          from: "agent",
          author: "Dana Lee",
          text: "It is in the footer under Returns.",
          at: minutesAgo(300),
        },
      ],
    },
  ];
}

export function seedRequests(): ContactRequest[] {
  return [
    {
      id: "req-001",
      formName: "Contact us",
      formVersion: 2,
      answers: [
        { label: "Company", value: "Hana Shops" },
        { label: "Shops", value: "3" },
      ],
      seenAt: null,
      seenBy: null,
      replyRequired: true,
      replyState: "Pending",
      name: "Hana Ito",
      email: "hana@example.com",
      subject: "Wholesale pricing",
      message: "We run three shops and want to order in bulk.",
      source: "Contact form · /contact",
      status: "New",
      assignee: null,
      reply: "",
      receivedAt: minutesAgo(55),
    },
    {
      id: "req-002",
      formName: "Contact us",
      formVersion: 2,
      answers: [{ label: "Page", value: "walnut shelf" }],
      seenAt: minutesAgo(500),
      seenBy: "Dana Lee",
      replyRequired: true,
      replyState: "Pending",
      name: "Omar Haddad",
      email: "omar@example.com",
      subject: "Broken image on product page",
      message: "The main photo on the walnut shelf page does not load.",
      source: "Contact form · /products/walnut-shelf",
      status: "Assigned",
      assignee: "Dana Lee",
      reply: "",
      receivedAt: minutesAgo(600),
    },
    {
      id: "req-003",
      formName: "Contact us",
      formVersion: 1,
      answers: [{ label: "Order number", value: "2291" }],
      seenAt: minutesAgo(1400),
      seenBy: "Dana Lee",
      replyRequired: true,
      replyState: "Replied",
      name: "Sofia Rossi",
      email: "sofia@example.com",
      subject: "Invoice copy",
      message: "Could you resend the invoice for order 2291?",
      source: "Contact form · /contact",
      status: "Replied",
      assignee: "Dana Lee",
      reply: "Sent the invoice to your email.",
      receivedAt: minutesAgo(1500),
    },
    {
      id: "req-004",
      formName: "Feedback",
      formVersion: 1,
      answers: [{ label: "Rating", value: "5 of 5" }],
      seenAt: null,
      seenBy: null,
      replyRequired: false,
      replyState: "NotRequired",
      name: "Ken Ogawa",
      email: "ken@example.com",
      subject: "Great service",
      message: "The delivery was quick and the desk is lovely.",
      source: "Feedback form · /thank-you",
      status: "New",
      assignee: null,
      reply: "",
      receivedAt: minutesAgo(90),
    },
  ];
}

export function seedMailThreads(): MailThread[] {
  return [
    {
      id: "mail-001",
      from: "supplier@example.com",
      subject: "Re: delivery window",
      snippet: "We can deliver on Thursday between 9 and 12.",
      unread: true,
      receivedAt: minutesAgo(30),
    },
    {
      id: "mail-002",
      from: "noah@example.com",
      subject: "Question about warranty",
      snippet: "How long is the warranty on the standing desk?",
      unread: true,
      receivedAt: minutesAgo(200),
    },
    {
      id: "mail-003",
      from: "ines@example.com",
      subject: "Thanks!",
      snippet: "The replacement arrived today, all good.",
      unread: false,
      receivedAt: minutesAgo(2000),
    },
  ];
}

export function seedSettings(): SupportSettings {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  return {
    routing: "RoundRobin",
    offlineMessage: "We are away right now. Leave a message and we will reply.",
    hours: days.map((day, i) => ({
      day,
      open: i < 5,
      from: "09:00",
      to: "17:30",
    })),
    widget: {
      color: "#2563eb",
      greeting: "Hi! How can we help?",
      position: "Right",
    },
    origins: ["https://www.acme-retail.example"],
  };
}

export function seedAnalytics(): AnalyticsSummary {
  const random = seededRandom(7);
  const points = Array.from(
    { length: 14 },
    (_, i) => ({
      day: `D-${13 - i}`,
      conversations: 12 + Math.round(random() * 24),
      firstResponseSec: 40 + Math.round(random() * 140),
    }));
  const total = points.reduce((sum, p) => sum + p.conversations, 0);
  const avg = Math.round(
    points.reduce((sum, p) => sum + p.firstResponseSec, 0) / points.length,
  );
  return { points, total, avgFirstResponseSec: avg, resolvedRate: 0.87 };
}
