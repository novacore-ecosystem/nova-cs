"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
} from "@novacore-ecosystem/frontend-next-shadcn";

import {
  useConversationActions,
  useConversationCountsQuery,
  useConversationsQuery,
  useOverviewQuery,
} from "@/features/support/api/support.queries";
import { buildConversationSections } from "@/features/support/components/ConversationsPage/ConversationSections";
import { ConversationList } from "@/features/support/components/ConversationsPage/ConversationList";
import { ConversationThread } from "@/features/support/components/ConversationsPage/ConversationThread";
import type { ConversationTab } from "@/services/cs/cs.types";
import { useCan, useSessionUser } from "@/shared/auth";
import { Permissions } from "@/shared/authorization/permissions";
import { ChatAside, ChatLayout } from "@/shared/chat-layout";
import { errorMessage } from "@/shared/lib/error-message";
import { useToast } from "@/shared/toast";
import { ViewOnlyBadge } from "@/shared/ui";
import { useT } from "@/shared/i18n";

export function ConversationsPage() {
  const t = useT();
  const user = useSessionUser();
  const toast = useToast();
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

  return (
    <>
      <PageHeader
        title={t("chat.title")}
        description={t("chat.description")}
        actions={canReply ? null : <ViewOnlyBadge />}
      />
      {query.isError ? (
        <ErrorState onRetry={() => void query.refetch()} />
      ) : null}
      {query.isLoading ? <LoadingState /> : null}
      {query.data ? (
        <ChatLayout
          hasSelection={selected !== null}
          onBack={() => setSelectedId(null)}
          list={
            <ConversationList
              tab={tab}
              onTabChange={setTab}
              counts={counts}
              search={search}
              onSearchChange={setSearch}
              items={items}
              selectedId={selectedId}
              onSelect={open}
            />
          }
          thread={
            selected ? (
              <ConversationThread
                conversation={selected}
                me={user.name}
                canReply={canReply}
                team={team}
                highlightId={highlightId}
                visitorTyping={
                  actions.simulateVisitor.isPending &&
                  actions.simulateVisitor.variables === selected.id
                }
                onClose={() =>
                  run(
                    () => actions.close.mutateAsync(selected.id),
                    t("chat.closed"),
                  )
                }
                onTransfer={(to, message) =>
                  run(
                    () =>
                      actions.transfer.mutateAsync({
                        id: selected.id,
                        to,
                        message,
                      }),
                    t("chat.transferred", { name: to }),
                  )
                }
                onToggleFlag={() =>
                  run(() => actions.toggleFlag.mutateAsync(selected.id))
                }
                onSend={async text => {
                  try {
                    if (selected.status === "Waiting") {
                      await actions.accept.mutateAsync(selected.id);
                      setTab("Mine");
                    }
                    await actions.reply.mutateAsync({ id: selected.id, text });
                  } catch (e) {
                    toast.error(t("chat.error"), errorMessage(e));
                    throw e;
                  }
                  void actions.simulateVisitor.mutateAsync(selected.id);
                }}
              />
            ) : (
              <EmptyState
                title={t("chat.selectOne")}
                description={t("chat.selectOneHint")}
              />
            )
          }
          aside={
            selected ? (
              <ChatAside
                key={selected.id}
                sections={buildConversationSections({
                  conversation: selected,
                  canWrite: canReply,
                  onAddNote: text =>
                    run(
                      () =>
                        actions.addNote.mutateAsync({
                          id: selected.id,
                          text,
                        }),
                      t("chat.noteAdded"),
                    ),
                  onSetTags: tags =>
                    run(() =>
                      actions.setTags.mutateAsync({ id: selected.id, tags }),
                    ),
                  onJumpTo: setHighlightId,
                })}
              />
            ) : null
          }
        />
      ) : null}
    </>
  );
}
