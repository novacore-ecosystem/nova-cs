/** Query keys of the whole app; features invalidate by prefix */
export const keys = {
  overview: ["overview"] as const,
  conversations: ["conversations"] as const,
  requests: ["requests"] as const,
  mailbox: ["mailbox"] as const,
  settings: ["settings"] as const,
  channels: ["channels"] as const,
  analytics: ["analytics"] as const,
};
