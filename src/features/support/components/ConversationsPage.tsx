"use client";

import { useMemo, useState } from "react";
import {
  Badge,
  Button,
  EmptyState,
  ErrorState,
  Input,
  LoadingState,
  PageHeader,
  RelativeTime,
  Textarea,
} from "@novacore-ecosystem/frontend-next-shadcn";

import {
  useConversationActions,
  useConversationsQuery,
} from "@/features/support/api/support.queries";
import { Permissions } from "@/shared/authorization/permissions";
import { useCan, useSessionUser } from "@/shared/auth";
import { errorMessage } from "@/shared/lib/error-message";
import { useToast } from "@/shared/toast";

type Tab = "Waiting" | "Mine" | "All";

export function ConversationsPage() {
  const user = useSessionUser();
  const can = useCan();
  const toast = useToast();
  const query = useConversationsQuery();
  const actions = useConversationActions(user.name);
  const [tab, setTab] = useState<Tab>("Waiting");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [transferTo, setTransferTo] = useState("");
  const canReply = can(Permissions.Conversation.Reply);

  const rows = useMemo(
    () => {
      const all = query.data ?? [];
      if (tab === "Waiting") return all.filter(c => c.status === "Waiting");
      if (tab === "Mine")
        return all.filter(c => c.assignee === user.name && c.status !== "Closed");

      return all;
    },
    [query.data, tab, user.name]);
  const selected = (query.data ?? []).find(c => c.id === selectedId) ?? null;
  const isMine = selected?.assignee === user.name && selected.status === "Open";

  const run = async (action: () => Promise<unknown>, done?: string) => {
    try {
      await action();
      if (done) toast.success(done);
    } catch (e) {
      toast.error("Could not complete", errorMessage(e));
    }
  };

  const send = async () => {
    if (!selected) return;

    await run(() => actions.reply.mutateAsync({ id: selected.id, text }));
    setText("");
  };

  return (
    <>
      <PageHeader
        title="Conversations"
        description="Live chats from your website visitors."
      />
      <div className="mb-3 flex gap-2" role="tablist">
        {(["Waiting", "Mine", "All"] as Tab[]).map(t => (
          <Button
            key={t}
            role="tab"
            aria-selected={tab === t}
            size="sm"
            variant={tab === t ? "primary" : "outline"}
            onClick={() => setTab(t)}
          >
            {t}
          </Button>
        ))}
      </div>
      {query.isLoading ? <LoadingState /> : null}
      {query.isError ? (
        <ErrorState onRetry={() => void query.refetch()} />
      ) : null}
      {query.data ? (
        <div className="grid min-h-[28rem] gap-4 lg:grid-cols-[20rem_1fr]">
          <ul className="space-y-1.5 overflow-y-auto">
            {rows.length === 0 ? <EmptyState title="Nothing here" /> : null}
            {rows.map(c => (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(c.id)}
                  className={`w-full rounded-md border p-3 text-left text-sm ${
                    c.id === selectedId
                      ? "border-primary bg-accent"
                      : "border-border bg-card"
                  }`}
                >
                  <span className="flex items-center justify-between font-medium">
                    {c.visitor}
                    <Badge
                      variant={c.status === "Waiting" ? "warning" : "secondary"}
                    >
                      {c.status}
                    </Badge>
                  </span>
                  <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                    {c.messages.at(-1)?.text}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    <RelativeTime date={c.updatedAt} />
                  </span>
                </button>
              </li>
            ))}
          </ul>

          <div className="flex flex-col rounded-lg border border-border bg-card">
            {selected ? (
              <>
                <div className="flex flex-wrap items-center gap-2 border-b border-border p-3 text-sm">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">{selected.visitor}</p>
                    <p className="text-xs text-muted-foreground">
                      On {selected.page}
                      {selected.assignee ? ` · ${selected.assignee}` : ""}
                    </p>
                  </div>
                  {canReply && selected.status === "Waiting" ? (
                    <Button
                      size="sm"
                      onClick={() =>
                        run(
                          () => actions.accept.mutateAsync(selected.id),
                          "You joined")
                      }
                    >
                      Accept
                    </Button>
                  ) : null}
                  {canReply && isMine ? (
                    <>
                      <Input
                        aria-label="Transfer to"
                        className="h-8 w-32"
                        placeholder="Agent name"
                        value={transferTo}
                        onChange={e => setTransferTo(e.target.value)}
                      />
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={!transferTo.trim()}
                        onClick={() =>
                          run(
                            () =>
                              actions.transfer.mutateAsync({
                                id: selected.id,
                                to: transferTo,
                              }),
                            "Transferred")
                        }
                      >
                        Transfer
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          run(
                            () => actions.close.mutateAsync(selected.id),
                            "Closed")
                        }
                      >
                        Close
                      </Button>
                    </>
                  ) : null}
                </div>
                <ol className="flex-1 space-y-2 overflow-y-auto p-3 text-sm">
                  {selected.messages.map(m => (
                    <li
                      key={m.id}
                      className={
                        m.from === "system"
                          ? "text-center text-xs text-muted-foreground"
                          : m.from === "agent"
                            ? "ml-auto max-w-[80%] rounded-lg bg-primary p-2 text-primary-foreground"
                            : "max-w-[80%] rounded-lg bg-muted p-2"
                      }
                    >
                      {m.text}
                    </li>
                  ))}
                </ol>
                {canReply && isMine ? (
                  <div className="flex gap-2 border-t border-border p-3">
                    <Textarea
                      aria-label="Message"
                      rows={2}
                      value={text}
                      onChange={e => setText(e.target.value)}
                    />
                    <Button
                      disabled={!text.trim() || actions.reply.isPending}
                      onClick={send}
                    >
                      Send
                    </Button>
                  </div>
                ) : null}
              </>
            ) : (
              <EmptyState title="Select a conversation" />
            )}
          </div>
        </div>
      ) : null}
    </>
  );
}
