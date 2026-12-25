import type {
  AnalyticsQuery,
  AnalyticsReport,
  ChannelAccount,
  ChannelAccountCreate,
  ChannelAccountUpdate,
  SupportQueue,
  ContactRequest,
  Conversation,
  ConversationCounts,
  ConversationTab,
  MailboxInfo,
  MailFolder,
  MailFolderCounts,
  MailQuery,
  MailThread,
  OverviewStats,
  Page,
  RequestBulkAction,
  RequestCounts,
  RequestQuery,
  SupportSettings,
  TransferRequest,
} from "./cs.types";

export interface ConversationService {
  list(tab: ConversationTab, agent: string): Promise<Conversation[]>;
  counts(agent: string): Promise<ConversationCounts>;
  get(id: string): Promise<Conversation>;
  markRead(id: string): Promise<Conversation>;
  accept(id: string, agent: string): Promise<Conversation>;
  transfer(id: string, request: TransferRequest): Promise<Conversation>;
  /** Demo only: the visitor answers after a short delay */
  simulateVisitorReply?(id: string): Promise<Conversation>;
  reply(id: string, agent: string, text: string): Promise<Conversation>;
  close(id: string): Promise<Conversation>;
  setTags(id: string, tags: string[]): Promise<Conversation>;
  addNote(id: string, agent: string, text: string): Promise<Conversation>;
  toggleFlag(id: string): Promise<Conversation>;
}

export interface RequestService {
  search(query: RequestQuery): Promise<Page<ContactRequest>>;
  counts(): Promise<RequestCounts>;
  forms(): Promise<string[]>;
  markSeen(id: string, agent: string): Promise<ContactRequest>;
  assign(id: string, agent: string): Promise<ContactRequest>;
  reply(id: string, text: string): Promise<ContactRequest>;
  close(id: string): Promise<ContactRequest>;
  bulk(
    ids: string[],
    action: RequestBulkAction,
    agent: string,
  ): Promise<number>;
}

export interface MailService {
  getMailbox(): Promise<MailboxInfo>;
  connect(address: string): Promise<MailboxInfo>;
  disconnect(): Promise<MailboxInfo>;
  counts(): Promise<MailFolderCounts>;
  search(query: MailQuery): Promise<Page<MailThread>>;
  get(id: string): Promise<MailThread>;
  markRead(id: string, read: boolean): Promise<MailThread>;
  move(id: string, folder: MailFolder): Promise<MailThread>;
  toggleStar(id: string): Promise<MailThread>;
  reply(id: string, text: string): Promise<MailThread>;
}

export interface SupportAdminService {
  getOverview(agent: string): Promise<OverviewStats>;
  getSettings(): Promise<SupportSettings>;
  saveSettings(settings: SupportSettings): Promise<SupportSettings>;
  getAnalytics(query: AnalyticsQuery): Promise<AnalyticsReport>;
}

export interface ChannelAccountService {
  list(): Promise<ChannelAccount[]>;
  queues(): Promise<SupportQueue[]>;
  create(input: ChannelAccountCreate): Promise<void>;
  update(account: ChannelAccount, input: ChannelAccountUpdate): Promise<void>;
  authorize(account: ChannelAccount): Promise<void>;
}
