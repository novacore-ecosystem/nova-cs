import { chatCall } from "@/shared/chat/chat.http";

import type { ChannelAccountService } from "../cs.service";
import type { ChannelAccount } from "../cs.types";

const CHANNELS = "/admin/channels";

function send(method: string, body: unknown): RequestInit {
  return { method, body: JSON.stringify(body) };
}

/** Channel accounts over the admin endpoints of the chat service */
export function createRealChannelService(): ChannelAccountService {
  return {
    list: () => chatCall<ChannelAccount[]>(CHANNELS),

    async create(input) {
      await chatCall<string>(
        CHANNELS,
        send("POST", { ...input, queueId: null }),
      );
    },

    async update(account, input) {
      await chatCall<boolean>(
        `${CHANNELS}/${account.id}`,
        send("PUT", { ...input, queueId: account.queueId }),
      );
    },
  };
}
