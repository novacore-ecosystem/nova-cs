import {
  BarChart3,
  Inbox,
  LayoutDashboard,
  Mail,
  MessageSquare,
  Settings2,
} from "lucide-react";
import type { NavigationGroup } from "@novacore-ecosystem/frontend-next-shadcn";

import { Permissions } from "@/shared/authorization/permissions";

/**
 * Group ids are storage keys for the open or closed state; renaming one
 * resets what users saved
 */
export function buildNavigation(): NavigationGroup[] {
  return [
    {
      id: "root",
      items: [
        {
          id: "overview",
          label: "Overview",
          href: "/",
          icon: <LayoutDashboard className="h-4 w-4" />,
        },
      ],
    },
    {
      id: "customers",
      title: "Customers",
      collapsible: true,
      items: [
        {
          id: "conversations",
          label: "Conversations",
          href: "/conversations",
          permission: Permissions.Conversation.View,
          icon: <MessageSquare className="h-4 w-4" />,
        },
        {
          id: "requests",
          label: "Contact requests",
          href: "/requests",
          permission: Permissions.Request.View,
          icon: <Inbox className="h-4 w-4" />,
        },
        {
          id: "mailbox",
          label: "Support email",
          href: "/mailbox",
          permission: Permissions.Mailbox.View,
          icon: <Mail className="h-4 w-4" />,
        },
      ],
    },
    {
      id: "setup",
      title: "Insights & setup",
      collapsible: true,
      items: [
        {
          id: "analytics",
          label: "Response analytics",
          href: "/analytics",
          permission: Permissions.Analytics.View,
          icon: <BarChart3 className="h-4 w-4" />,
        },
        {
          id: "settings",
          label: "Settings",
          href: "/settings",
          permission: Permissions.Settings.View,
          icon: <Settings2 className="h-4 w-4" />,
        },
      ],
    },
  ];
}

const PAGE_TITLES: Record<string, string> = {
  "/": "Overview",
  "/conversations": "Conversations",
  "/requests": "Contact requests",
  "/mailbox": "Support email",
  "/analytics": "Response analytics",
  "/settings": "Settings",
};

const SECTION_OF: Record<string, string> = {
  "/conversations": "Customers",
  "/requests": "Customers",
  "/mailbox": "Customers",
  "/analytics": "Insights & setup",
  "/settings": "Insights & setup",
};

export function buildBreadcrumb(pathname: string) {
  if (pathname === "/") return [{ label: "Overview" }];

  const section = SECTION_OF[pathname];
  const title = PAGE_TITLES[pathname];
  if (!title) return [];
  return section ? [{ label: section }, { label: title }] : [{ label: title }];
}
