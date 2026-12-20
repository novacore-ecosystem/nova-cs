"use client";

import {
  ContentPanel,
  LoadingState,
  PageHeader,
} from "@novacore-ecosystem/frontend-next-shadcn";
import Link from "next/link";

import { useOverviewQuery } from "@/features/support/api/support.queries";
import { useSessionUser } from "@/shared/auth";

export function OverviewPage() {
  const user = useSessionUser();
  const stats = useOverviewQuery(user.name).data;
  if (!stats) return <LoadingState />;

  const tiles = [
    { label: "Waiting chats", value: stats.waiting, href: "/conversations" },
    { label: "Your open chats", value: stats.mine, href: "/conversations" },
    { label: "New requests", value: stats.newRequests, href: "/requests" },
    { label: "Unread emails", value: stats.unreadMail, href: "/mailbox" },
  ];

  return (
    <>
      <PageHeader
        title="Customer support"
        description="What needs an answer right now."
      />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map(t => (
          <Link key={t.label} href={t.href}>
            <ContentPanel className="hover:border-primary">
              <p className="text-xs text-muted-foreground">{t.label}</p>
              <p className="text-3xl font-semibold">{t.value}</p>
            </ContentPanel>
          </Link>
        ))}
      </div>
    </>
  );
}
