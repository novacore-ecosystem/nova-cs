"use client";

import { useEffect, useMemo, useRef, type ReactNode } from "react";

import { useConversationCountsQuery } from "@/features/support/api/support.queries";
import { useSessionUser } from "@/shared/auth";
import { useT } from "@/shared/i18n";
import { AppShell } from "@/shared/layout";
import { useToast } from "@/shared/toast";

/** App shell that also tells the agent when a chat is transferred to them */
export function WorkspaceShell({ children }: { children: ReactNode }) {
  const t = useT();
  const toast = useToast();
  const user = useSessionUser();
  const handoffs = useConversationCountsQuery(user.name).data?.Handoffs;
  const previous = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (handoffs === undefined) return;

    const grew = previous.current !== undefined && handoffs > previous.current;
    previous.current = handoffs;
    if (grew) toast.info(t("chat.handoffNew"), t("chat.handoffNewHint"));
  }, [handoffs, t, toast]);

  const badges = useMemo(() => ({ handoffs: handoffs ?? 0 }), [handoffs]);

  return <AppShell navigationBadges={badges}>{children}</AppShell>;
}
