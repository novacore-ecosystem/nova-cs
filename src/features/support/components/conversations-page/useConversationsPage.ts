"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import {
  useConversationActions,
  useConversationCountsQuery,
  useConversationsQuery,
  useOverviewQuery,
} from "@/features/support/api/support.queries";
import type { ConversationTab } from "@/services/cs/cs.types";
import { useCan, useSessionUser } from "@/shared/auth";
import { useChatRealtime, useChatSend } from "@/shared/chat";
import { Permissions } from "@/shared/authorization/permissions";
import { errorMessage } from "@/shared/lib/error-message";
import { useToast } from "@/shared/toast";
import { useT } from "@/shared/i18n";

export function useConversationsPage() {
  const t = useT();
  const user = useSessionUser();
  const toast = useToast();
  useChatRealtime();
  const sendThroughStore = useChatSend(user.name);
  const isReal = process.env.NEXT_PUBLIC_CHAT_API === "real";
  const canReply = useCan()(Permissions.Conversation.Reply);
  const actions = useConversationActions(user.name);
  const counts = useConversationCountsQuery(user.name).data;
  const team = (useOverviewQuery(user.name).data?.team ?? []).map(t => t.agent);
  const [tab, setTab] = useState<ConversationTab>("Unassigned");
  const landed = useRef(false);
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [highlightId, setHighlightId] = useState<string | null>(null);
  // Open on the transferred chats first when some are waiting for this agent
  useEffect(() => {
    if (landed.current || !counts) return;

    landed.current = true;
    if (counts.Handoffs > 0) setTab("Handoffs");
  }, [counts]);
  const query = useConversationsQuery(tab, user.name);

  const items = useMemo(() => {
    const term = search.trim().toLowerCase();
    return (query.data ?? []).filter(
      c =>
        !term ||
        c.visitor.toLowerCase().includes(term) ||
        c.page.toLowerCase().includes(term) ||
        c.tags.some(t => t.includes(term)),
    );
  }, [query.data, search]);
  const selected = items.find(c => c.id === selectedId) ?? null;

  const run = async (action: () => Promise<unknown>, done?: string) => {
    try {
      await action();
      if (done) toast.success(done);
    } catch (e) {
      toast.error(t("chat.error"), errorMessage(e));
    }
  };

  const open = (id: string) => {
    setSelectedId(id);
    setHighlightId(null);
    void actions.markRead.mutateAsync(id);
  };

  const sendMessage = async (id: string, text: string) => {
    if (isReal) {
      await sendThroughStore(id, text);

      return;
    }

    await actions.reply.mutateAsync({ id, text });
    void actions.simulateVisitor.mutateAsync(id);
  };

  return {
    user,
    toast,
    sendMessage,
    canReply,
    actions,
    counts,
    team,
    tab,
    setTab,
    search,
    setSearch,
    selectedId,
    setSelectedId,
    highlightId,
    setHighlightId,
    query,
    items,
    selected,
    run,
    open,
  };
}
