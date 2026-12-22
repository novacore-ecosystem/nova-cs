"use client";

import { useEffect, useState } from "react";
import {
  Badge,
  Button,
  RelativeTime,
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  Textarea,
} from "@novacore-ecosystem/frontend-next-shadcn";

import type { ContactRequest } from "@/services/cs/cs.types";
import { GuardedButton } from "@/shared/ui";
import { useT } from "@/shared/i18n";

interface RequestDetailSheetProps {
  request: ContactRequest | null;
  me: string;
  canManage: boolean;
  onClose: () => void;
  onSeen: (id: string) => Promise<unknown>;
  onAssign: (id: string) => Promise<unknown>;
  onReply: (id: string, text: string) => Promise<unknown>;
  onCloseRequest: (id: string) => Promise<unknown>;
}

/** Everything about one request in a side panel, so the list keeps its place */
export function RequestDetailSheet({
  request: r,
  me,
  canManage,
  onClose,
  onSeen,
  onAssign,
  onReply,
  onCloseRequest,
}: RequestDetailSheetProps) {
  const t = useT();
  const [draft, setDraft] = useState("");

  useEffect(
    () => {
      setDraft("");
      if (r && r.seenAt === null && canManage) void onSeen(r.id);
    },
    // Opening a request marks it as seen once
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [r?.id],
  );

  const isClosed = r?.status === "Closed";
  const canWriteReply = !!r && !isClosed && r.status !== "Replied";

  return (
    <Sheet open={!!r} onOpenChange={open => !open && onClose()}>
      <SheetContent
        side="right"
        className="w-full overflow-y-auto sm:w-[34rem]"
      >
        {r ? (
          <div className="space-y-5 p-4">
            <SheetHeader>
              <SheetTitle>{r.subject}</SheetTitle>
              <p className="text-sm text-muted-foreground">
                {r.name} · {r.email}
              </p>
            </SheetHeader>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <Badge variant="secondary">{r.status}</Badge>
              <Badge variant="outline">
                {r.formName} v{r.formVersion}
              </Badge>
              {r.replyRequired ? null : (
                <Badge variant="outline">{t("requests.replyOptional")}</Badge>
              )}
              <span className="text-muted-foreground">
                Received <RelativeTime date={r.receivedAt} />
              </span>
            </div>

            <section className="space-y-1">
              <h3 className="text-sm font-semibold">{t("requests.message")}</h3>
              <p className="rounded-md bg-muted p-3 text-sm">{r.message}</p>
            </section>

            {r.answers.length > 0 ? (
              <section className="space-y-1">
                <h3 className="text-sm font-semibold">
                  {t("requests.formAnswers")}
                </h3>
                <dl className="grid grid-cols-2 gap-2 text-sm">
                  {r.answers.map(a => (
                    <div key={a.label}>
                      <dt className="text-xs text-muted-foreground">
                        {a.label}
                      </dt>
                      <dd>{a.value}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            ) : null}

            <section className="space-y-1 text-sm">
              <h3 className="font-semibold">{t("requests.handling")}</h3>
              <p className="text-muted-foreground">
                {r.seenAt && r.seenBy ? (
                  <>
                    {t("requests.seenBy", { name: r.seenBy })}{" "}
                    <RelativeTime date={r.seenAt} />
                  </>
                ) : (
                  t("requests.notSeen")
                )}
                {" · "}
                {r.assignee
                  ? t("requests.assignedTo", { name: r.assignee })
                  : t("requests.unassigned")}
              </p>
            </section>

            {r.reply ? (
              <section className="space-y-1">
                <h3 className="text-sm font-semibold">
                  {t("requests.replySentHeading")}
                </h3>
                <p className="rounded-md border border-border p-3 text-sm">
                  {r.reply}
                </p>
              </section>
            ) : null}

            {canWriteReply ? (
              <section className="space-y-2">
                <h3 className="text-sm font-semibold">
                  {r.replyRequired
                    ? t("requests.reply")
                    : t("requests.replyOptionalLabel")}
                </h3>
                <Textarea
                  aria-label={`Reply to ${r.name}`}
                  rows={4}
                  value={draft}
                  disabled={!canManage}
                  onChange={event => setDraft(event.target.value)}
                />
              </section>
            ) : null}

            <div className="flex flex-wrap gap-2 border-t border-border pt-3">
              {canWriteReply ? (
                <GuardedButton
                  size="sm"
                  allowed={canManage}
                  reason={t("requests.noRight")}
                  disabled={!draft.trim()}
                  onClick={async () => {
                    await onReply(r.id, draft);
                    setDraft("");
                  }}
                >
                  {t("requests.sendReply")}
                </GuardedButton>
              ) : null}
              {r.assignee !== me && !isClosed ? (
                <GuardedButton
                  size="sm"
                  variant="outline"
                  allowed={canManage}
                  reason={t("requests.noRight")}
                  onClick={() => void onAssign(r.id)}
                >
                  {t("requests.assignToMe")}
                </GuardedButton>
              ) : null}
              {isClosed ? null : (
                <GuardedButton
                  size="sm"
                  variant="ghost"
                  allowed={canManage}
                  reason={t("requests.noRight")}
                  onClick={() => void onCloseRequest(r.id)}
                >
                  {r.replyRequired && r.replyState !== "Replied"
                    ? t("requests.closeWithout")
                    : "Close"}
                </GuardedButton>
              )}
              <Button
                size="sm"
                variant="outline"
                className="ml-auto"
                onClick={onClose}
              >
                {t("requests.done")}
              </Button>
            </div>
          </div>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
