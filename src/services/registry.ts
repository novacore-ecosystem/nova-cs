import { getChatSelf, getChatSelfName } from "@/shared/chat/chat.self";
import type {
  ConversationService,
  MailService,
  RequestService,
  SupportAdminService,
} from "./cs/cs.service";
import { createRealConversationService } from "./cs/real/real-conversation.service";
import {
  mockConversationService,
  mockMailService,
  mockRequestService,
  mockSupportAdminService,
} from "./cs/mock/mock-support.service";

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
const isReal = process.env.NEXT_PUBLIC_CHAT_API === "real";

const services: Services = {
  conversations: isReal
    ? createRealConversationService({
        selfId: getChatSelf,
        selfName: getChatSelfName,
      })
    : mockConversationService,
  requests: mockRequestService,
  mail: mockMailService,
  admin: mockSupportAdminService,
};

export function getServices(): Services {
  return services;
}
