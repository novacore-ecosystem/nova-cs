export type ApiConversationStatus = "Queued" | "Open" | "Closed";

export interface ApiConversationSummary {
  id: string;
  status: ApiConversationStatus;
  title: string;
  contactId: string | null;
  assigneeId: string | null;
  reason: string;
  lastActivityAt: string;
  lastMessageSequence: number;
  unreadCount: number;
}

export interface ApiNote {
  id: string;
  authorId: string | null;
  authorName: string;
  content: string;
  createdAt: string;
}

export interface ApiTransfer {
  id: string;
  conversationId: string;
  fromUserId: string;
  toUserId: string;
  status: "Pending" | "Accepted" | "Rejected" | "Cancelled" | "Expired";
  reason: string;
  requestedAt: string;
}

export interface ApiSupportRecord {
  conversation: ApiConversationSummary & { closedAt: string | null };
  notes: ApiNote[];
  tagIds: string[];
  transfers: ApiTransfer[];
}

export interface ApiPage<T> {
  items: T[];
  totalCount: number;
}

export interface ApiTag {
  id: string;
  name: string;
}

export interface ApiContact {
  id: string;
  displayName: string;
  email: string | null;
}
