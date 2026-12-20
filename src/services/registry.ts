import type {
  ConversationService,
  RequestService,
  SupportAdminService,
} from "@/services/cs/cs.service";
import {
  mockConversationService,
  mockRequestService,
  mockSupportAdminService,
} from "@/services/cs/mock/mock-support.service";

export interface Services {
  conversations: ConversationService;
  requests: RequestService;
  admin: SupportAdminService;
}

/**
 * Single switch between transports. Only the mock set exists today; a real
 * set replaces entries one by one without touching features
 */
const services: Services = {
  conversations: mockConversationService,
  requests: mockRequestService,
  admin: mockSupportAdminService,
};

export function getServices(): Services {
  return services;
}
