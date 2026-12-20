import {
  BarChart3,
  Inbox,
  LayoutDashboard,
  Mail,
  MessageSquare,
  Settings2,
} from "lucide-react";
import type { Translator } from "@novacore-ecosystem/frontend-foundation";
import type { NavigationGroup } from "@novacore-ecosystem/frontend-next-shadcn";

import { Permissions } from "@/shared/authorization/permissions";

/**
 * Group ids are storage keys for the open or closed state; renaming one
 * resets what users saved
 */
export interface NavigationBadges {
  /** Conversations transferred to the signed-in agent and not opened yet */
  handoffs: number;
}

export function buildNavigation(
  t: Translator,
  badges: NavigationBadges = { handoffs: 0 },
): NavigationGroup[] {
  return [
    {
      id: "root",
      items: [
        {
          id: "overview",
          label: t("shell.nav.overview"),
          href: "/",
          icon: <LayoutDashboard className="h-4 w-4" />,
        },
      ],
    },
    {
      id: "customers",
      title: t("shell.nav.customers"),
      collapsible: true,
      items: [
        {
          id: "conversations",
          label: t("shell.nav.conversations"),
          href: "/conversations",
          permission: Permissions.Conversation.View,
          icon: <MessageSquare className="h-4 w-4" />,
          badge:
            badges.handoffs > 0 ? (
              <span className="rounded-full bg-destructive px-1.5 text-[10px] font-semibold leading-4 text-destructive-foreground">
                {badges.handoffs}
              </span>
            ) : undefined,
        },
        {
          id: "requests",
          label: t("shell.nav.requests"),
          href: "/requests",
          permission: Permissions.Request.View,
          icon: <Inbox className="h-4 w-4" />,
        },
        {
          id: "mailbox",
          label: t("shell.nav.mailbox"),
          href: "/mailbox",
          permission: Permissions.Mailbox.View,
          icon: <Mail className="h-4 w-4" />,
        },
      ],
    },
    {
      id: "setup",
      title: t("shell.nav.insightsSetup"),
      collapsible: true,
      items: [
        {
          id: "analytics",
          label: t("shell.nav.analytics"),
          href: "/analytics",
          permission: Permissions.Analytics.View,
          icon: <BarChart3 className="h-4 w-4" />,
        },
        {
          id: "settings",
          label: t("shell.nav.settings"),
          href: "/settings",
          permission: Permissions.Settings.View,
          icon: <Settings2 className="h-4 w-4" />,
        },
      ],
    },
  ];
}

const PAGE_TITLES: Record<string, string> = {
  "/": "overview",
  "/conversations": "conversations",
  "/requests": "requests",
  "/mailbox": "mailbox",
  "/analytics": "analytics",
  "/settings": "settings",
};

const SECTION_OF: Record<string, string> = {
  "/conversations": "customers",
  "/requests": "customers",
  "/mailbox": "customers",
  "/analytics": "insightsSetup",
  "/settings": "insightsSetup",
};

export function buildBreadcrumb(pathname: string, t: Translator) {
  const nav = (key: string) => t(`shell.nav.${key}`);
  if (pathname === "/") return [{ label: nav("overview") }];

  const sectionKey = SECTION_OF[pathname];
  const titleKey = PAGE_TITLES[pathname];
  if (!titleKey) return [];

  const title = { label: nav(titleKey) };
  return sectionKey ? [{ label: nav(sectionKey) }, title] : [title];
}
