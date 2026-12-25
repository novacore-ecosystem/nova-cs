import type { ChatAttachment } from "@novacore-ecosystem/frontend-foundation/chat";

export interface Page<T> {
  items: T[];
  total: number;
  pageNumber: number;
  pageSize: number;
}

export interface PageQuery {
  pageNumber: number;
  pageSize: number;
}

// Conversations

export type ConversationStatus = "Waiting" | "Open" | "Closed";

export interface ChatMessage {
  id: string;
  from: "visitor" | "agent" | "system";
  author: string;
  text: string;
  at: string;
  attachments?: ChatAttachment[];
}

export interface ConversationNote {
  id: string;
  author: string;
  text: string;
  at: string;
}

export interface ConversationFile {
  id: string;
  name: string;
  sizeKb: number;
  sentBy: string;
  at: string;
}

export interface TransferRequest {
  to: string;
  from: string;
  /** Optional hand-off message for the new owner, kept as an internal note */
  message?: string;
}

export interface Handoff {
  from: string;
  to: string;
  /** Message written by the previous owner, may be empty */
  message: string;
  at: string;
  /** The new owner opened the conversation */
  seen: boolean;
}

export interface Conversation {
  id: string;
  visitor: string;
  email: string;
  page: string;
  status: ConversationStatus;
  assignee: string | null;
  messages: ChatMessage[];
  tags: string[];
  notes: ConversationNote[];
  files: ConversationFile[];
  /** Set while the current owner received the chat from a teammate */
  handoff: Handoff | null;
  flagged: boolean;
  /** Visitor messages the agent has not opened yet */
  unread: number;
  /** Channel the customer writes from; empty for the website chat */
  channel?: ChannelKind | null;
  /** Whether the customer still follows the account; only channels with a follow state */
  follow?: "Following" | "Unfollowed" | null;
  updatedAt: string;
}

export type ConversationTab =
  "Handoffs" | "Unassigned" | "Mine" | "Open" | "Closed" | "Flagged";

export type ConversationCounts = Record<ConversationTab, number>;

// Contact requests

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

export type RequestTab =
  "All" | "Unseen" | "Awaiting" | "Replied" | "Closed" | "NoReply";

export type RequestCounts = Record<RequestTab, number>;

export interface RequestQuery extends PageQuery {
  tab: RequestTab;
  search: string;
  form: string;
  /** Agent name, "none" for unassigned, empty for anyone */
  assignee: string;
  /** Inclusive dates as yyyy-mm-dd, empty for open ended */
  from: string;
  to: string;
  sort: "newest" | "oldest";
}

export type RequestBulkAction = "seen" | "assign" | "close";

// Mailbox

export type MailFolder = "Inbox" | "Sent" | "Archive" | "Spam";

export interface MailMessage {
  id: string;
  from: string;
  to: string;
  at: string;
  body: string;
  outgoing: boolean;
}

export interface MailThread {
  id: string;
  folder: MailFolder;
  from: string;
  subject: string;
  snippet: string;
  unread: boolean;
  starred: boolean;
  messages: MailMessage[];
  receivedAt: string;
}

export interface MailboxInfo {
  connected: boolean;
  address: string;
}

export interface MailQuery extends PageQuery {
  folder: MailFolder;
  search: string;
  unreadOnly: boolean;
}

export type MailFolderCounts = Record<
  MailFolder,
  { total: number; unread: number }
>;

// Settings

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

// Analytics

export type Granularity = "day" | "week" | "month" | "year";

export interface AnalyticsQuery {
  granularity: Granularity;
  /** Any date inside the wanted period, yyyy-mm-dd */
  anchor: string;
}

export type MetricUnit = "count" | "seconds" | "percent" | "score";

export interface AnalyticsKpi {
  key: string;
  label: string;
  value: number;
  previous: number;
  unit: MetricUnit;
  /** True when a lower number is the better result */
  lowerIsBetter: boolean;
}

export interface AnalyticsPoint {
  label: string;
  conversations: number;
  resolved: number;
  requests: number;
  firstResponseSec: number;
}

export interface AgentStat {
  name: string;
  handled: number;
  avgFirstResponseSec: number;
  csat: number;
  resolvedRate: number;
}

export interface AnalyticsReport {
  periodLabel: string;
  previousLabel: string;
  kpis: AnalyticsKpi[];
  points: AnalyticsPoint[];
  channels: { label: string; value: number }[];
  /** Rows are weekdays Mon to Sun, columns are 2 hour blocks from 06:00 */
  heatmap: number[][];
  agents: AgentStat[];
  sources: { label: string; count: number }[];
}

// Overview

export type AttentionKind = "chat" | "request" | "mail";

export interface AttentionItem {
  id: string;
  kind: AttentionKind;
  title: string;
  detail: string;
  at: string;
  href: string;
}

export interface TeamLoad {
  agent: string;
  open: number;
}

export interface OverviewStats {
  waiting: number;
  mine: number;
  open: number;
  newRequests: number;
  unreadMail: number;
  resolvedToday: number;
  avgFirstResponseSec: number;
  longestWaitMin: number;
  attention: AttentionItem[];
  team: TeamLoad[];
}

// Channel accounts

export type ChannelKind = "Zalo" | "Facebook";

/** A connected social account; secrets are write-only and never returned */
export interface ChannelAccount {
  id: string;
  channel: ChannelKind;
  externalId: string;
  name: string;
  appId: string;
  queueId: string | null;
  isActive: boolean;
  hasRefreshToken: boolean;
  accessTokenExpiresAt: string | null;
  tokensUpdatedAt: string | null;
  needsReauthorization: boolean;
}

export interface ChannelAccountCreate {
  channel: ChannelKind;
  externalId: string;
  name: string;
  appId: string;
  secretKey: string;
  accessToken: string;
  refreshToken: string;
  queueId: string | null;
}

/** A blank secret keeps the stored one */
export interface ChannelAccountUpdate {
  name: string;
  appId: string;
  secretKey: string;
  accessToken: string;
  refreshToken: string;
  queueId: string | null;
  isActive: boolean;
}

/** A support queue that conversations of a channel can be routed to */
export interface SupportQueue {
  id: string;
  name: string;
  isDefault: boolean;
  isActive: boolean;
}
