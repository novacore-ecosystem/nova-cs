"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRightLeft, Flag, XCircle } from "lucide-react";
import {
  Badge,
  Button,
  Tooltip,
} from "@novacore-ecosystem/frontend-next-shadcn";

import { ChatComposer } from "@/features/support/components/ConversationsPage/ChatComposer";
import { TransferDialog } from "@/features/support/components/ConversationsPage/TransferDialog";
import type { Conversation } from "@/services/cs/cs.types";
import { GuardedButton } from "@/shared/ui";
import { useT } from "@/shared/i18n";

interface ConversationThreadProps {
  conversation: Conversation;
  me: string;
  canReply: boolean;
  team: string[];
  highlightId: string | null;
  /** The visitor is composing an answer */
  visitorTyping: boolean;
  onAccept: () => Promise<unknown>;
  onClose: () => Promise<unknown>;
  onTransfer: (to: string, message: string) => Promise<unknown>;
  onToggleFlag: () => Promise<unknown>;
  onSend: (text: string) => Promise<unknown>;
}

function TypingBubble({ name }: { name: string }) {
  const t = useT();
  return (
    <li
      aria-label={t("chat.typing", { name })}
      className="msg-enter flex w-fit items-center gap-1 rounded-2xl rounded-bl-sm bg-muted px-3 py-3"
    >
      {[0, 150, 300].map(delay => (
        <span
          key={delay}
          className="size-1.5 animate-bounce rounded-full bg-muted-foreground/60 motion-reduce:animate-none"
          style={{ animationDelay: `${delay}ms` }}
        />
      ))}
    </li>
  );
}

export function ConversationThread({
  conversation: c,
  me,
  canReply,
  team,
  highlightId,
  visitorTyping,
  onAccept,
  onClose,
  onTransfer,
  onToggleFlag,
  onSend,
}: ConversationThreadProps) {
  const t = useT();
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [transferOpen, setTransferOpen] = useState(false);
  const endRef = useRef<HTMLLIElement>(null);
  // Messages that exist when a conversation opens do not animate
  const baseline = useRef({ id: c.id, count: c.messages.length });
  if (baseline.current.id !== c.id)
    baseline.current = { id: c.id, count: c.messages.length };

  const isMine = c.assignee === me && c.status === "Open";
  const canCompose = canReply && isMine;
  const canManage = canReply && isMine;
  const manageReason = canReply
    ? t("chat.acceptFirst")
    : t("chat.noReplyRight");
  const placeholder =
    c.status === "Closed"
      ? t("chat.closedPlaceholder")
      : !canReply
        ? t("chat.noReplyRight")
        : t("chat.acceptToReply");

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [c.id, c.messages.length, visitorTyping]);

  useEffect(() => {
    if (highlightId)
      document
        .getElementById(`msg-${highlightId}`)
        ?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [highlightId]);

  const send = async () => {
    const message = text;
    setSending(true);
    setText("");
    try {
      await onSend(message);
    } catch (error) {
      setText(message);
      throw error;
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <header className="border-b border-border text-sm">
        <div className="flex items-center gap-2 px-4 py-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 font-semibold">
              <span className="truncate">{c.visitor}</span>
              <Badge
                variant={c.status === "Waiting" ? "warning" : "secondary"}
                className="shrink-0"
              >
                {t(`chat.status${c.status}`)}
              </Badge>
            </div>
            <p className="truncate text-xs text-muted-foreground">
              {t("chat.onPage", { page: c.page })}
              {c.assignee ? ` · ${c.assignee}` : ""}
            </p>
          </div>
          <Tooltip content={c.flagged ? t("chat.removeFlag") : t("chat.flag")}>
            <Button
              size="icon"
              variant="ghost"
              aria-pressed={c.flagged}
              aria-label={c.flagged ? t("chat.removeFlag") : t("chat.flag")}
              onClick={() => void onToggleFlag()}
            >
              <Flag
                className={`size-4 ${c.flagged ? "fill-warning text-warning" : ""}`}
              />
            </Button>
          </Tooltip>
        </div>

        {c.status !== "Closed" ? (
          <div
            role="toolbar"
            aria-label={t("chat.toolbar")}
            className="flex flex-wrap items-center gap-2 border-t border-border bg-muted/30 px-4 py-2"
          >
            {c.status === "Waiting" ? (
              <GuardedButton
                size="sm"
                allowed={canReply}
                reason={t("chat.noReplyRight")}
                onClick={() => void onAccept()}
              >
                {t("chat.accept")}
              </GuardedButton>
            ) : (
              <span className="text-xs text-muted-foreground">
                {isMine
                  ? t("chat.handling")
                  : t("chat.assignedTo") + ": " + (c.assignee ?? "")}
              </span>
            )}
            <div className="ml-auto flex items-center gap-2">
              <GuardedButton
                size="sm"
                variant="outline"
                allowed={canManage}
                reason={manageReason}
                onClick={() => setTransferOpen(true)}
              >
                <ArrowRightLeft className="size-4" />
                {t("chat.transferAction")}
              </GuardedButton>
              <GuardedButton
                size="sm"
                variant="outline"
                allowed={canManage}
                reason={manageReason}
                onClick={() => void onClose()}
              >
                <XCircle className="size-4" />
                {t("chat.close")}
              </GuardedButton>
            </div>
          </div>
        ) : null}
      </header>

      <ol className="min-h-0 flex-1 space-y-2 overflow-y-auto p-4 text-sm">
        {c.messages.map((m, index) => (
          <li
            id={`msg-${m.id}`}
            key={m.id}
            className={`${index >= baseline.current.count ? "msg-enter " : ""}${
              m.from === "system"
                ? "text-center text-xs text-muted-foreground"
                : m.from === "agent"
                  ? `ml-auto w-fit max-w-[75%] whitespace-pre-wrap break-words rounded-2xl rounded-br-sm bg-primary px-3 py-2 text-primary-foreground ${highlightId === m.id ? "ring-2 ring-warning" : ""}`
                  : `w-fit max-w-[75%] whitespace-pre-wrap break-words rounded-2xl rounded-bl-sm bg-muted px-3 py-2 ${highlightId === m.id ? "ring-2 ring-warning" : ""}`
            }`}
          >
            {m.text}
          </li>
        ))}
        {visitorTyping ? <TypingBubble name={c.visitor} /> : null}
        <li ref={endRef} aria-hidden />
      </ol>

      <ChatComposer
        value={text}
        onChange={setText}
        onSubmit={() => void send().catch(() => undefined)}
        disabled={!canCompose}
        sending={sending}
        placeholder={canCompose ? t("chat.writeReply") : placeholder}
        canReply={canReply}
      />

      <TransferDialog
        open={transferOpen}
        visitor={c.visitor}
        candidates={team.filter(name => name !== me)}
        onClose={() => setTransferOpen(false)}
        onTransfer={onTransfer}
      />
    </>
  );
}
