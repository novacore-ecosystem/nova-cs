import { suite } from "./suite";
import { login } from "./login";
import { overview } from "./overview";
import { analytics } from "./analytics";
import { mail } from "./mail";
import { requests } from "./requests";
import { chat } from "./chat";
import type { en } from "@/shared/i18n/messages/en";
import { common } from "./common";
import { shell } from "./shell";
import { channels } from "./channels";
import type { Messages } from "@/shared/i18n/messages/types";

export const vi: Messages<typeof en> = {
  common,
  shell,
  channels,
  chat,
  requests,
  mail,
  analytics,
  overview,
  login,
  suite,
};
