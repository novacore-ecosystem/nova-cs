import { suite } from "./suite";
import { login } from "./login";
import { overview } from "./overview";
import { analytics } from "./analytics";
import { mail } from "./mail";
import { requests } from "./requests";
import { chat } from "./chat";
import { common } from "./common";
import { shell } from "./shell";
import { channels } from "./channels";

export const en = {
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
} as const;
