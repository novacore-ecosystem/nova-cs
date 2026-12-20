"use client";

import { useState } from "react";
import {
  Badge,
  Button,
  ContentPanel,
  EmptyState,
  ErrorState,
  LoadingState,
  PageHeader,
  RelativeTime,
  Textarea,
} from "@novacore-ecosystem/frontend-next-shadcn";

import {
  useRequestActions,
  useRequestsQuery,
} from "@/features/support/api/support.queries";
import { Permissions } from "@/shared/authorization/permissions";
import { useCan, useSessionUser } from "@/shared/auth";
import { errorMessage } from "@/shared/lib/error-message";
import { useToast } from "@/shared/toast";

export function RequestsPage() {
  const user = useSessionUser();
  const can = useCan();
  const toast = useToast();
  const query = useRequestsQuery();
  const actions = useRequestActions(user.name);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const canManage = can(Permissions.Request.Manage);

  const run = async (action: () => Promise<unknown>, done: string) => {
    try {
      await action();
      toast.success(done);
    } catch (e) {
      toast.error("Could not complete", errorMessage(e));
    }
  };

  return (
    <>
      <PageHeader
        title="Contact requests"
        description="Messages sent through the contact forms on your website."
      />
      {query.isLoading ? <LoadingState /> : null}
      {query.isError ? (
        <ErrorState onRetry={() => void query.refetch()} />
      ) : null}
      {query.data?.length === 0 ? <EmptyState title="No requests" /> : null}
      <div className="space-y-3">
        {query.data?.map(r => (
          <ContentPanel key={r.id} className="space-y-2 text-sm">
            <div className="flex flex-wrap items-center gap-2">
              <p className="min-w-0 flex-1 font-semibold">{r.subject}</p>
              {r.seenAt === null ? (
                <Badge variant="warning">Unseen</Badge>
              ) : null}
              <Badge variant="secondary">
                {r.replyState === "NotRequired"
                  ? "No reply needed"
                  : r.replyState}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              {r.name} · {r.email} · {r.source} ·{" "}
              <RelativeTime date={r.receivedAt} />
              {r.assignee ? ` · ${r.assignee}` : ""}
            </p>
            <p className="text-xs text-muted-foreground">
              {r.formName} v{r.formVersion}
            </p>
            <p>{r.message}</p>
            {r.answers.length > 0 ? (
              <dl className="grid gap-x-4 gap-y-1 text-xs sm:grid-cols-2">
                {r.answers.map(a => (
                  <div key={a.label}>
                    <dt className="inline text-muted-foreground">
                      {a.label}:{" "}
                    </dt>
                    <dd className="inline">{a.value}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
            {r.reply ? (
              <p className="rounded-md bg-muted p-2">Reply: {r.reply}</p>
            ) : null}
            {canManage && r.status !== "Closed" ? (
              <div className="space-y-2">
                {r.status !== "Replied" ? (
                  <Textarea
                    aria-label={`Reply to ${r.name}`}
                    placeholder={r.replyRequired ? "" : "Reply (optional)"}
                    rows={2}
                    value={drafts[r.id] ?? ""}
                    onChange={e =>
                      setDrafts({ ...drafts, [r.id]: e.target.value })
                    }
                  />
                ) : null}
                <div className="flex gap-2">
                  {r.seenAt === null ? (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        run(
                          () => actions.markSeen.mutateAsync(r.id),
                          "Marked as seen")
                      }
                    >
                      Mark as seen
                    </Button>
                  ) : null}
                  {r.assignee !== user.name ? (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        run(
                          () => actions.assign.mutateAsync(r.id),
                          "Assigned to you")
                      }
                    >
                      Assign to me
                    </Button>
                  ) : null}
                  {r.status !== "Replied" ? (
                    <Button
                      size="sm"
                      disabled={!(drafts[r.id] ?? "").trim()}
                      onClick={() =>
                        run(
                          () =>
                            actions.reply.mutateAsync({
                              id: r.id,
                              text: drafts[r.id] ?? "",
                            }),
                          "Reply sent")
                      }
                    >
                      Send reply
                    </Button>
                  ) : null}
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      run(() => actions.close.mutateAsync(r.id), "Closed")
                    }
                  >
                    {r.replyRequired ? "Close" : "Close without reply"}
                  </Button>
                </div>
              </div>
            ) : null}
          </ContentPanel>
        ))}
      </div>
    </>
  );
}
