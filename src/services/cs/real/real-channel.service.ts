import { chatCall } from "@/shared/chat/chat.http";

import type { ChannelAccountService } from "../cs.service";
import type { ChannelAccount, SupportQueue } from "../cs.types";

const CHANNELS = "/admin/channels";

function send(method: string, body: unknown): RequestInit {
  return { method, body: JSON.stringify(body) };
}

/** Channel accounts over the admin endpoints of the chat service */
export function createRealChannelService(): ChannelAccountService {
  return {
    list: () => chatCall<ChannelAccount[]>(CHANNELS),

    queues: () => chatCall<SupportQueue[]>("/admin/queues"),

    async create(input) {
      await chatCall<string>(CHANNELS, send("POST", input));
    },

    async update(account, input) {
      await chatCall<boolean>(`${CHANNELS}/${account.id}`, send("PUT", input));
    },

    async authorize(account) {
      await chatCall<boolean>(
        `${CHANNELS}/${account.id}/authorize`,
        send("POST", {}),
      );
    },
  };
}
