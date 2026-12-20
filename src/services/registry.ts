import type {
  ConversationService,
  MailService,
  RequestService,
  SupportAdminService,
} from "@/services/cs/cs.service";
import {
  mockConversationService,
  mockMailService,
  mockRequestService,
  mockSupportAdminService,
} from "@/services/cs/mock/mock-support.service";

export interface Services {
  conversations: ConversationService;
  requests: RequestService;
  mail: MailService;
  admin: SupportAdminService;
}

/**
 * Single switch between transports. Only the mock set exists today; a real
 * set replaces entries one by one without touching features
 */
const services: Services = {
  conversations: mockConversationService,
  requests: mockRequestService,
  mail: mockMailService,
  admin: mockSupportAdminService,
};

export function getServices(): Services {
  return services;
}
