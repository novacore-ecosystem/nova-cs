export type ConversationStatus = "Waiting" | "Open" | "Closed";

export interface ChatMessage {
  id: string;
  from: "visitor" | "agent" | "system";
  author: string;
  text: string;
  at: string;
}

export interface Conversation {
  id: string;
  visitor: string;
  email: string;
  page: string;
  status: ConversationStatus;
  assignee: string | null;
  messages: ChatMessage[];
  updatedAt: string;
}

export type RequestStatus = "New" | "Assigned" | "Replied" | "Closed";

export type ReplyState = "NotRequired" | "Pending" | "Replied";

export interface FormAnswer {
  label: string;
  value: string;
}

export interface ContactRequest {
  id: string;
  formName: string;
  formVersion: number;
  answers: FormAnswer[];
  seenAt: string | null;
  seenBy: string | null;
  replyRequired: boolean;
  replyState: ReplyState;
  name: string;
  email: string;
  subject: string;
  message: string;
  source: string;
  status: RequestStatus;
  assignee: string | null;
  reply: string;
  receivedAt: string;
}

export interface MailThread {
  id: string;
  from: string;
  subject: string;
  snippet: string;
  unread: boolean;
  receivedAt: string;
}

export interface MailboxInfo {
  connected: boolean;
  address: string;
  threads: MailThread[];
}

export type RoutingMode = "RoundRobin" | "LeastBusy" | "Manual";

export interface DaySchedule {
  day: string;
  open: boolean;
  from: string;
  to: string;
}

export interface SupportSettings {
  routing: RoutingMode;
  offlineMessage: string;
  hours: DaySchedule[];
  widget: {
    color: string;
    greeting: string;
    position: "Left" | "Right";
  };
  origins: string[];
}

export interface AnalyticsPoint {
  day: string;
  conversations: number;
  firstResponseSec: number;
}

export interface AnalyticsSummary {
  points: AnalyticsPoint[];
  avgFirstResponseSec: number;
  resolvedRate: number;
  total: number;
}

export interface OverviewStats {
  waiting: number;
  mine: number;
  open: number;
  newRequests: number;
  unreadMail: number;
}
