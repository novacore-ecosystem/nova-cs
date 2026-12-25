import type { ChannelAccountService } from "@/services/cs/cs.service";
import type { ChannelAccount, SupportQueue } from "@/services/cs/cs.types";
import { clone, delay, MockError, nowIso } from "@/services/mock/helpers";

const DAY_MS = 86_400_000;

const QUEUES: SupportQueue[] = [
  { id: "queue-1", name: "General", isDefault: true, isActive: true },
  { id: "queue-2", name: "Sales", isDefault: false, isActive: true },
];

let accounts: ChannelAccount[] = [
  {
    id: "channel-1",
    channel: "Zalo",
    externalId: "4321098765",
    name: "Acme Official Account",
    appId: "1234567890",
    queueId: null,
    isActive: true,
    hasRefreshToken: true,
    accessTokenExpiresAt: new Date(Date.now() + DAY_MS).toISOString(),
    tokensUpdatedAt: nowIso(),
    needsReauthorization: false,
  },
  {
    id: "channel-2",
    channel: "Facebook",
    externalId: "108765432109876",
    name: "Acme Fan Page",
    appId: "9876543210",
    queueId: "queue-2",
    isActive: true,
    hasRefreshToken: false,
    accessTokenExpiresAt: new Date(Date.now() + 60 * DAY_MS).toISOString(),
    tokensUpdatedAt: nowIso(),
    needsReauthorization: false,
  },
];

function accountOf(id: string): ChannelAccount {
  const found = accounts.find(a => a.id === id);
  if (!found) throw new MockError("NotFound", "Channel account not found");

  return found;
}

export const mockChannelService: ChannelAccountService = {
  async list() {
    await delay();
    return clone(accounts);
  },

  async queues() {
    await delay();
    return clone(QUEUES);
  },

  async create(input) {
    await delay(150, 300);
    if (accounts.some(a => a.externalId === input.externalId))
      throw new MockError("Duplicate", "This account is already connected");

    accounts = [
      ...accounts,
      {
        id: `channel-${accounts.length + 1}`,
        channel: input.channel,
        externalId: input.externalId,
        name: input.name,
        appId: input.appId,
        queueId: input.queueId,
        isActive: true,
        hasRefreshToken: input.refreshToken.length > 0,
        accessTokenExpiresAt: new Date(Date.now() + DAY_MS).toISOString(),
        tokensUpdatedAt: nowIso(),
        needsReauthorization: false,
      },
    ];
  },

  async update(account, input) {
    await delay(150, 300);
    const current = accountOf(account.id);
    const hasNewTokens =
      input.accessToken.length > 0 || input.refreshToken.length > 0;

    accounts = accounts.map(a =>
      a.id !== current.id
        ? a
        : {
            ...a,
            name: input.name,
            appId: input.appId,
            queueId: input.queueId,
            isActive: input.isActive,
            hasRefreshToken: a.hasRefreshToken || input.refreshToken.length > 0,
            needsReauthorization: hasNewTokens ? false : a.needsReauthorization,
            tokensUpdatedAt: hasNewTokens ? nowIso() : a.tokensUpdatedAt,
          },
    );
  },

  async authorize(account) {
    await delay(400, 700);
    const current = accountOf(account.id);

    accounts = accounts.map(a =>
      a.id !== current.id
        ? a
        : {
            ...a,
            hasRefreshToken: true,
            needsReauthorization: false,
            accessTokenExpiresAt: new Date(Date.now() + DAY_MS).toISOString(),
            tokensUpdatedAt: nowIso(),
          },
    );
  },
};
