"use client";

import Link from "next/link";
import { Check, Inbox, Lock, Mail, MessageSquare } from "lucide-react";
import {
  Badge,
  ContentPanel,
  EmptyState,
  LoadingState,
  PageHeader,
  RelativeTime,
  StatCard,
  StatCardRow,
} from "@novacore-ecosystem/frontend-next-shadcn";

import { useOverviewQuery } from "@/features/support/api/support.queries";
import type { AttentionKind } from "@/services/cs/cs.types";
import { useCan, useSessionUser } from "@/shared/auth";
import { Permissions } from "@/shared/authorization/permissions";
import { useT } from "@/shared/i18n";

const KIND_ICON = { chat: MessageSquare, request: Inbox, mail: Mail };

const KIND_PERMISSION: Record<AttentionKind, string> = {
  chat: Permissions.Conversation.View,
  request: Permissions.Request.View,
  mail: Permissions.Mailbox.View,
};

const CAPABILITIES = [
  { label: "overview.capChat", permission: Permissions.Conversation.Reply },
  { label: "overview.capRequests", permission: Permissions.Request.Manage },
  { label: "overview.capMail", permission: Permissions.Mailbox.Manage },
  { label: "overview.capAnalytics", permission: Permissions.Analytics.View },
  { label: "overview.capSettings", permission: Permissions.Settings.View },
];

const duration = (minutes: number) =>
  minutes >= 60
    ? `${Math.floor(minutes / 60)}h ${minutes % 60}m`
    : `${minutes}m`;

export function OverviewPage() {
  const t = useT();
  const user = useSessionUser();
  const can = useCan();
  const stats = useOverviewQuery(user.name).data;
  if (!stats) return <LoadingState />;

  const attention = stats.attention.filter(a => can(KIND_PERMISSION[a.kind]));
  const maxOpen = Math.max(1, ...stats.team.map(m => m.open));

  return (
    <>
      <PageHeader
        title={t("overview.welcome", { name: user.name.split(" ")[0] })}
        description={t("overview.welcomeHint")}
        status={<Badge variant="info">{user.roles[0]}</Badge>}
      />

      <StatCardRow className="mb-4">
        <StatCard
          label={t("overview.unassignedChats")}
          value={stats.waiting}
          tone="warning"
          icon={<MessageSquare />}
        />
        <StatCard
          label={t("overview.yourOpenChats")}
          value={stats.mine}
          tone="brand"
          icon={<MessageSquare />}
        />
        <StatCard
          label={t("overview.unseenRequests")}
          value={stats.newRequests}
          tone="info"
          icon={<Inbox />}
        />
        <StatCard
          label={t("overview.unreadEmails")}
          value={stats.unreadMail}
          tone="info"
          icon={<Mail />}
        />
      </StatCardRow>

      <div className="grid gap-4 xl:grid-cols-3">
        <ContentPanel className="xl:col-span-2">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-sm font-semibold">
              {t("overview.needsAttention")}
            </h2>
            <span className="text-xs text-muted-foreground">
              {t(
"overview.longestWait",
{
                wait: duration(stats.longestWaitMin),
                resolved: stats.resolvedToday,
              })}
            </span>
          </div>
          {attention.length === 0 ? (
            <EmptyState
              title={t("overview.allClear")}
              description={t("overview.nothingWaiting")}
            />
          ) : (
            <ul className="divide-y divide-border">
              {attention.map(item => {
                const Icon = KIND_ICON[item.kind];
                return (
                  <li key={`${item.kind}-${item.id}`}>
                    <Link
                      href={item.href}
                      className="flex items-center gap-3 py-2.5 text-sm hover:bg-accent/40"
                    >
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted">
                        <Icon className="size-4" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-medium">
                          {item.title}
                        </span>
                        <span className="block truncate text-xs text-muted-foreground">
                          {item.detail}
                        </span>
                      </span>
                      <span className="shrink-0 text-xs text-muted-foreground">
                        <RelativeTime date={item.at} />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </ContentPanel>

        <div className="space-y-4">
          <ContentPanel>
            <h2 className="mb-1 text-sm font-semibold">
              {t("overview.yourRole")}
            </h2>
            <p className="mb-3 text-xs text-muted-foreground">
              {t(
"overview.roleIn",
{
                role: user.roles[0],
                tenant: user.tenant.name,
              })}
            </p>
            <ul className="space-y-1.5 text-sm">
              {CAPABILITIES.map(c => {
                const allowed = can(c.permission);
                return (
                  <li
                    key={c.label}
                    className={`flex items-center gap-2 ${allowed ? "" : "text-muted-foreground"}`}
                  >
                    {allowed ? (
                      <Check className="size-4 text-success" />
                    ) : (
                      <Lock className="size-4" />
                    )}
                    {t(c.label)}
                  </li>
                );
              })}
            </ul>
          </ContentPanel>

          {can(Permissions.Analytics.View) ? (
            <ContentPanel>
              <h2 className="mb-3 text-sm font-semibold">
                {t("overview.teamWorkload")}
              </h2>
              <ul className="space-y-2 text-sm">
                {stats.team.map(m => (
                  <li key={m.agent}>
                    <div className="mb-1 flex justify-between">
                      <span>{m.agent}</span>
                      <span className="tabular-nums text-muted-foreground">
                        {t("overview.openCount", { count: m.open })}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-muted">
                      <div
                        className="h-1.5 rounded-full bg-primary"
                        style={{ width: `${(m.open / maxOpen) * 100}%` }}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </ContentPanel>
          ) : null}
        </div>
      </div>
    </>
  );
}
