import type { ChatAttachment } from "@novacore-ecosystem/frontend-foundation/chat";
import { seededRandom } from "@/services/mock/helpers";
import type {
  ChatMessage,
  ContactRequest,
  Conversation,
  MailFolder,
  MailThread,
  SupportSettings,
} from "@/services/cs/cs.types";

export const AGENTS = ["Dana Lee", "Leo Nguyen", "Noa Vo", "Mina Tran"];

const minutesAgo = (m: number) =>
  new Date(Date.now() - m * 60_000).toISOString();
const daysAgo = (d: number, extraMinutes = 0) =>
  minutesAgo(d * 1440 + extraMinutes);

const pick = <T>(list: readonly T[], random: () => number): T =>
  list[Math.floor(random() * list.length)]!;

const message = (
  id: string,
  from: ChatMessage["from"],
  author: string,
  text: string,
  at: string): ChatMessage => ({ id, from, author, text, at });

// Conversations

interface ConversationSeed {
  id: string;
  visitor: string;
  email: string;
  page: string;
  status: Conversation["status"];
  assignee: string | null;
  tags: string[];
  flagged?: boolean;
  unread?: number;
  handoff?: { from: string; to: string; message: string };
  /** Minutes since the transfer */
  handoffAge?: number;
  /** Minutes since the last message */
  age: number;
  lines: [ChatMessage["from"], string][];
}

const CONVERSATION_SEEDS: ConversationSeed[] = [
  {
    id: "conv-001",
    visitor: "Guest 4821",
    email: "",
    page: "/pricing",
    status: "Waiting",
    assignee: null,
    tags: ["pricing"],
    unread: 1,
    age: 3,
    lines: [["visitor", "Hi, does the Pro plan include more than one user?"]],
  },
  {
    id: "conv-002",
    visitor: "Linh Pham",
    email: "linh@example.com",
    page: "/products/oak-desk",
    status: "Waiting",
    assignee: null,
    tags: ["product"],
    unread: 2,
    age: 9,
    lines: [
      ["visitor", "Is the oak desk available in 160 cm?"],
      ["visitor", "I need it before the 24th."],
    ],
  },
  {
    id: "conv-003",
    visitor: "Marco Silva",
    email: "marco@example.com",
    page: "/contact",
    status: "Open",
    assignee: "Dana Lee",
    tags: ["delivery", "vip"],
    flagged: true,
    age: 21,
    lines: [
      ["visitor", "My order has not arrived yet."],
      ["agent", "Sorry about that, let me check the tracking for you."],
    ],
  },
  {
    id: "conv-004",
    visitor: "Guest 1107",
    email: "",
    page: "/",
    status: "Closed",
    assignee: "Dana Lee",
    tags: ["policy"],
    age: 300,
    lines: [
      ["visitor", "Where can I find your return policy?"],
      ["agent", "It is in the footer under Returns."],
    ],
  },
  {
    id: "conv-005",
    visitor: "Hana Ito",
    email: "hana@example.com",
    page: "/wholesale",
    status: "Open",
    assignee: "Leo Nguyen",
    tags: ["wholesale"],
    unread: 1,
    age: 14,
    lines: [
      ["visitor", "Do you ship to Osaka in bulk?"],
      ["agent", "Yes, from 20 units we ship by freight."],
      ["visitor", "What is the lead time?"],
    ],
  },
  {
    id: "conv-006",
    visitor: "Guest 7730",
    email: "",
    page: "/products/standing-desk",
    status: "Open",
    assignee: "Leo Nguyen",
    tags: ["product"],
    age: 47,
    handoff: {
      from: "Dana Lee",
      to: "Leo Nguyen",
      message: "Customer also asks about monitor arms, I promised a quote today.",
    },
    handoffAge: 6,
    lines: [
      ["visitor", "Can the standing desk hold two monitors?"],
      ["agent", "Yes, up to 80 kg."],
    ],
  },
  {
    id: "conv-007",
    visitor: "Omar Haddad",
    email: "omar@example.com",
    page: "/account",
    status: "Open",
    assignee: "Mina Tran",
    tags: ["account"],
    age: 62,
    handoff: {
      from: "Noa Vo",
      to: "Mina Tran",
      message: "Reset link did not work twice. Please check the account.",
    },
    handoffAge: 12,
    lines: [
      ["visitor", "I cannot sign in to my account."],
      ["agent", "I sent a reset link, please check your email."],
    ],
  },
  {
    id: "conv-008",
    visitor: "Sofia Rossi",
    email: "sofia@example.com",
    page: "/orders/2291",
    status: "Closed",
    assignee: "Noa Vo",
    tags: ["invoice"],
    age: 1500,
    lines: [
      ["visitor", "Please resend my invoice."],
      ["agent", "Done, it is in your inbox."],
    ],
  },
  {
    id: "conv-009",
    visitor: "Guest 2054",
    email: "",
    page: "/contact",
    status: "Waiting",
    assignee: null,
    tags: [],
    unread: 1,
    age: 16,
    lines: [["visitor", "Anyone there?"]],
  },
  {
    id: "conv-010",
    visitor: "Ken Ogawa",
    email: "ken@example.com",
    page: "/thank-you",
    status: "Closed",
    assignee: "Mina Tran",
    tags: ["feedback"],
    age: 2900,
    lines: [
      ["visitor", "Just wanted to say thanks."],
      ["agent", "Thank you Ken, glad you like it."],
    ],
  },
];

/** Channel and follow state of a few chats so the badges can be reviewed */
const CHANNEL_SAMPLES: Record<
  string,
  Pick<Conversation, "channel" | "follow">
> = {
  "conv-001": { channel: "Zalo", follow: "Following" },
  "conv-002": { channel: "Zalo", follow: "Unfollowed" },
  "conv-004": { channel: "Facebook", follow: null },
  "conv-005": { channel: "Zalo", follow: "Following" },
};

const PHOTO_SVG =
  "<svg xmlns='http://www.w3.org/2000/svg' width='240' height='150'>" +
  "<rect width='240' height='150' fill='#cbd5e1'/>" +
  "<text x='120' y='80' text-anchor='middle' font-family='sans-serif' " +
  "font-size='16' fill='#475569'>customer photo</text></svg>";

/** Customer files and images so the thread bubbles can be reviewed */
const SAMPLE_ATTACHMENTS: Record<string, ChatAttachment[]> = {
  "conv-003": [
    {
      id: "att-pdf",
      type: "File",
      fileName: "order-2291.pdf",
      contentType: "application/pdf",
      size: 188_416,
      url: "#",
    },
  ],
  "conv-005": [
    {
      id: "att-img",
      type: "Image",
      fileName: "broken-photo.svg",
      contentType: "image/svg+xml",
      size: 524_288,
      url: `data:image/svg+xml;utf8,${encodeURIComponent(PHOTO_SVG)}`,
      width: 240,
      height: 150,
    },
  ],
};

export function seedConversations(): Conversation[] {
  return CONVERSATION_SEEDS.map(s => {
    const messages = s.lines.map(([from, text], i) =>
      message(
        `${s.id}-m${i + 1}`,
        from,
        from === "visitor" ? s.visitor : (s.assignee ?? "Agent"),
        text,
        minutesAgo(s.age + (s.lines.length - 1 - i) * 4)),
    );
    const sample = SAMPLE_ATTACHMENTS[s.id];
    const firstVisitor = messages.find(x => x.from === "visitor");
    if (sample && firstVisitor) firstVisitor.attachments = sample;
    const hasFiles = s.id === "conv-003" || s.id === "conv-005";
    return {
      id: s.id,
      visitor: s.visitor,
      email: s.email,
      page: s.page,
      status: s.status,
      assignee: s.assignee,
      messages,
      tags: s.tags,
      notes:
        s.id === "conv-003"
          ? [
              {
                id: "note-1",
                author: "Dana Lee",
                text: "Customer is on the VIP list, escalate if late again.",
                at: minutesAgo(20),
              },
            ]
          : [],
      files: hasFiles
        ? [
            {
              id: `${s.id}-f1`,
              name:
                s.id === "conv-003" ? "order-2291.pdf" : "address-list.xlsx",
              sizeKb: 184,
              sentBy: s.visitor,
              at: minutesAgo(s.age + 8),
            },
          ]
        : [],
      flagged: s.flagged ?? false,
      handoff: s.handoff
        ? { ...s.handoff, at: minutesAgo(s.handoffAge ?? 5), seen: false }
        : null,
      unread: s.unread ?? 0,
      ...CHANNEL_SAMPLES[s.id],
      updatedAt: minutesAgo(s.age),
    };
  });
}

// Contact requests

const FORMS = [
  { name: "Contact us", version: 2, reply: true, weight: 6 },
  { name: "Quote request", version: 1, reply: true, weight: 3 },
  { name: "Feedback", version: 1, reply: false, weight: 2 },
  { name: "Event enquiry", version: 1, reply: true, weight: 1 },
] as const;

const SUBJECTS = [
  "Wholesale pricing",
  "Broken image on product page",
  "Invoice copy",
  "Delivery date question",
  "Warranty claim",
  "Showroom visit",
  "Custom size request",
  "Great service",
  "Payment failed",
  "Return an item",
  "Bulk order for an office",
  "Product care advice",
];

const SENDERS = [
  "Hana Ito",
  "Omar Haddad",
  "Sofia Rossi",
  "Ken Ogawa",
  "Linh Pham",
  "Marco Silva",
  "Ines Costa",
  "Noah Brown",
  "Mai Tran",
  "Paul Weber",
  "Aiko Mori",
  "Lucas Meyer",
  "Chloe Martin",
  "Tariq Aziz",
  "Elena Petrova",
];

const baseRequests = (): ContactRequest[] => [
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

const generatedRequests = (): ContactRequest[] => {
  const random = seededRandom(11);
  const weighted = FORMS.flatMap(f =>
    Array<(typeof FORMS)[number]>(f.weight).fill(f),
  );
  return Array.from(
    { length: 150 },
    (_, index) => {
      const form = pick(weighted, random);
      const ageDays = 1 + Math.floor(random() * 540);
      const isRecent = ageDays < 20;
      const sender = pick(SENDERS, random);
      const subject = pick(SUBJECTS, random);
      const agent = pick(AGENTS, random);
      const handled = !isRecent || random() > 0.4;
      const closed = handled && random() > 0.55;
      const replied = handled && form.reply && !closed;
      const status: ContactRequest["status"] = closed
        ? "Closed"
        : replied
        ? "Replied"
        : handled
          ? "Assigned"
          : "New";
      return {
        id: `req-${String(index + 5).padStart(3, "0")}`,
        formName: form.name,
        formVersion: form.version,
        answers: [
          {
            label: "Order number",
            value: String(2000 + Math.floor(random() * 900)),
          },
        ],
        seenAt: handled ? daysAgo(ageDays - 0.1) : null,
        seenBy: handled ? agent : null,
        replyRequired: form.reply,
        replyState: !form.reply
          ? "NotRequired"
          : replied || closed
          ? "Replied"
          : "Pending",
        name: sender,
        email: `${sender.split(" ")[0]!.toLowerCase()}${index}@example.com`,
        subject,
        message: `${subject}. Please get back to me when you can, order ${2000 + index}.`,
        source: `${form.name} form · /contact`,
        status,
        assignee: handled ? agent : null,
        reply:
        replied || closed ? "Thanks for your message, this is sorted." : "",
        receivedAt: daysAgo(ageDays, Math.floor(random() * 1200)),
      };
    });
};

export function seedRequests(): ContactRequest[] {
  return [...baseRequests(), ...generatedRequests()];
}

// Mail

const MAIL_SUBJECTS = [
  "Re: delivery window",
  "Question about warranty",
  "Thanks!",
  "Invoice for November",
  "Return label request",
  "Partnership proposal",
  "Order 2291 status",
  "Showroom opening hours",
  "Damaged package",
  "Price list update",
];

const MAIL_BODIES = [
  "We can deliver on Thursday between 9 and 12.",
  "How long is the warranty on the standing desk?",
  "The replacement arrived today, all good.",
  "Please find the invoice attached for your records.",
  "Could you send a return label for the oak chair?",
  "We would like to discuss stocking your range.",
];

export function seedMailThreads(): MailThread[] {
  const random = seededRandom(23);
  const folders: MailFolder[] = [
    "Inbox",
    "Inbox",
    "Inbox",
    "Sent",
    "Archive",
    "Spam",
  ];
  return Array.from(
    { length: 96 },
    (_, index) => {
      const folder = folders[index % folders.length]!;
      const subject = MAIL_SUBJECTS[index % MAIL_SUBJECTS.length]!;
      const body = MAIL_BODIES[index % MAIL_BODIES.length]!;
      const sender = `${SENDERS[index % SENDERS.length]!.split(" ")[0]!.toLowerCase()}@example.com`;
      const age = 20 + index * 330 + Math.floor(random() * 200);
      const outgoing = folder === "Sent";
      const unread = folder === "Inbox" && index < 24 && index % 2 === 0;
      const thread: MailThread = {
        id: `mail-${String(index + 1).padStart(3, "0")}`,
        folder,
        from: outgoing ? "support@acme-retail.example" : sender,
        subject,
        snippet: body,
        unread,
        starred: index % 11 === 0,
        receivedAt: minutesAgo(age),
        messages: [
          {
            id: `mail-${index + 1}-1`,
            from: outgoing ? "support@acme-retail.example" : sender,
            to: outgoing ? sender : "support@acme-retail.example",
            at: minutesAgo(age),
            body,
            outgoing,
          },
        ],
      };
      if (folder === "Archive")
        thread.messages.push({
          id: `mail-${index + 1}-2`,
          from: "support@acme-retail.example",
          to: sender,
          at: minutesAgo(age - 40),
          body: "Thanks for writing, we have sorted this for you.",
          outgoing: true,
        });
      return thread;
    });
}

// Settings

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
