export const channels = {
  tabGeneral: "General",
  tabChannels: "Channels",
  add: "Add account",
  empty: "No account connected yet.",
  pick: "Pick an account to see its settings.",
  inactive: "Inactive",
  status: {
    needsAuthorization: "Authorize again",
    missing: "No token",
    expired: "Token expired",
    connected: "Connected",
  },
  createTitle: "Connect a Zalo Official Account",
  createDescription: "Use the app created for your company on Zalo.",
  created: "Account connected",
  create: "Connect",
  save: "Save",
  saving: "Saving...",
  saved: "Account saved",
  defaultQueue: "Default queue",
  queueHint: "Conversations from this account wait in this queue",
  keepSecret: "Leave blank to keep the current value",
  copy: "Copy",
  copied: "Copied",
  webhookUrl: "Webhook URL",
  webhookEvents: "Events to subscribe",
  fields: {
    channel: "Channel",
    externalId: "Official Account id",
    name: "Display name",
    appId: "App id",
    secretKey: "App secret key",
    accessToken: "Access token",
    refreshToken: "Refresh token",
    queue: "Queue",
    active: "Receive and send messages",
  },
  tabs: {
    connection: "Connection",
    tokens: "Tokens",
    webhook: "Webhook",
  },
  kinds: {
    Zalo: "Zalo Official Account",
    Facebook: "Facebook Page",
  },
  facebook: {
    createTitle: "Connect a Facebook Page",
    createDescription: "Use the Meta app created for your company.",
    fields: {
      externalId: "Page id",
      appId: "Meta app id",
      secretKey: "App secret",
      accessToken: "Page access token",
    },
    howTo: {
      connectionBody:
        "In Meta for Developers open your app: the app id and app secret are under Settings > Basic. The Page id is on the About section of the Facebook Page.",
      tokensBody:
        "Generate a long-lived Page access token for the Page in the Graph API explorer and paste it here. It does not need a refresh token; create a new one if Meta invalidates it.",
      webhookTitle: "Connecting Facebook to NovaCore",
      webhookBody:
        "In your Meta app open Messenger > Webhooks, paste the URL above, subscribe the Page to the events listed, then send a message to the Page: it should appear in Conversations.",
    },
  },
  authorize: {
    button: "Connect with Zalo",
    hint: "Opens the Zalo consent page and stores the tokens for you, no copy and paste.",
    title: "Allow NovaCore to use {{name}}",
    description:
      "You will be sent to Zalo to approve access for this Official Account. NovaCore stores the tokens encrypted and renews them by itself.",
    permissions: {
      read: "Receive messages and events of the Official Account",
      send: "Send messages to followers as the Official Account",
      profile: "Read the profile of followers who message you",
    },
    allow: "Allow access",
    cancel: "Cancel",
    done: "Zalo connected, tokens stored",
  },
  howTo: {
    connectionTitle: "Where to find these values",
    connectionBody:
      "In the Zalo developer site open your app: the app id and secret key are on its settings page, the Official Account id is on the Official Account page. Each company uses its own app; ask the NovaCore team if you need help creating it.",
    tokensTitle: "Getting the tokens",
    tokensBody:
      "Create an OA access token and a refresh token for your app in the Zalo API explorer, then paste both here. NovaCore renews the access token by itself; a refresh token works once, so never use the same one elsewhere. Authorize again when the status asks for it.",
    webhookTitle: "Connecting Zalo to NovaCore",
    webhookBody:
      "In your Zalo app open Webhook, paste the URL above and tick the events listed. Then send a message to your Official Account: it should appear in Conversations.",
  },
} as const;
