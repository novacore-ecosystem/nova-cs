import type {
  AnalyticsSummary,
  ContactRequest,
  Conversation,
  MailboxInfo,
  OverviewStats,
  SupportSettings,
} from "@/services/cs/cs.types";

export interface ConversationService {
  list(): Promise<Conversation[]>;
  accept(id: string, agent: string): Promise<Conversation>;
  transfer(id: string, to: string): Promise<Conversation>;
  reply(
    id: string,
    agent: string,
    text: string): Promise<Conversation>;
  close(id: string): Promise<Conversation>;
}

export interface RequestService {
  list(): Promise<ContactRequest[]>;
  markSeen(id: string, agent: string): Promise<ContactRequest>;
  assign(id: string, agent: string): Promise<ContactRequest>;
  reply(id: string, text: string): Promise<ContactRequest>;
  close(id: string): Promise<ContactRequest>;
}

export interface SupportAdminService {
  getOverview(agent: string): Promise<OverviewStats>;
  getMailbox(): Promise<MailboxInfo>;
  connectMailbox(address: string): Promise<MailboxInfo>;
  disconnectMailbox(): Promise<MailboxInfo>;
  getSettings(): Promise<SupportSettings>;
  saveSettings(settings: SupportSettings): Promise<SupportSettings>;
  getAnalytics(): Promise<AnalyticsSummary>;
}
