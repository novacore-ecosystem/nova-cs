/** Permission keys of Nova CS (proposed, the backend follows this contract) */
export const Permissions = {
  Conversation: {
    View: "cs-conversation:view",
    Reply: "cs-conversation:reply",
  },
  Request: { View: "cs-request:view", Manage: "cs-request:manage" },
  Mailbox: { View: "cs-mailbox:view", Manage: "cs-mailbox:manage" },
  Settings: { View: "cs-settings:manage" },
  Analytics: { View: "cs-analytics:view" },
} as const;

export const ALL_PERMISSIONS: string[] = [
  Permissions.Conversation.View,
  Permissions.Conversation.Reply,
  Permissions.Request.View,
  Permissions.Request.Manage,
  Permissions.Mailbox.View,
  Permissions.Mailbox.Manage,
  Permissions.Settings.View,
  Permissions.Analytics.View,
];
