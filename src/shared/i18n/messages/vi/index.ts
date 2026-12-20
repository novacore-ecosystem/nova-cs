import { suite } from "@/shared/i18n/messages/vi/suite";
import { login } from "@/shared/i18n/messages/vi/login";
import { overview } from "@/shared/i18n/messages/vi/overview";
import { analytics } from "@/shared/i18n/messages/vi/analytics";
import { mail } from "@/shared/i18n/messages/vi/mail";
import { requests } from "@/shared/i18n/messages/vi/requests";
import { chat } from "@/shared/i18n/messages/vi/chat";
import type { en } from "@/shared/i18n/messages/en";
import { common } from "@/shared/i18n/messages/vi/common";
import { shell } from "@/shared/i18n/messages/vi/shell";
import type { Messages } from "@/shared/i18n/messages/types";

export const vi: Messages<typeof en> = {
  common,
  shell,
  chat,
  requests,
  mail,
  analytics,
  overview,
  login,
  suite,
};
