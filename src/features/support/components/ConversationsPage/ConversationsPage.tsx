"use client";

import {
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
} from "@novacore-ecosystem/frontend-next-shadcn";

import { buildConversationSections } from "@/features/support/components/ConversationsPage/ConversationSections";
import { ConversationList } from "@/features/support/components/ConversationsPage/ConversationList";
import { ConversationThread } from "@/features/support/components/ConversationsPage/ConversationThread";
import { ChatAside, ChatLayout } from "@/shared/chat-layout";
import { errorMessage } from "@/shared/lib/error-message";
import { ViewOnlyBadge } from "@/shared/ui";
import { useT } from "@/shared/i18n";
import { useConversationsPage } from "./useConversationsPage";

export function ConversationsPage() {
  const t = useT();
  const {
    user,
    toast,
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
  } = useConversationsPage();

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
