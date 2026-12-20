"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRightLeft, Flag, XCircle } from "lucide-react";
import {
  Button,
  RelativeTime,
  Tooltip,
} from "@novacore-ecosystem/frontend-next-shadcn";

import { ChatComposer } from "@/features/support/components/ConversationsPage/ChatComposer";
import { TransferDialog } from "@/features/support/components/ConversationsPage/TransferDialog";
import type { Conversation, ConversationStatus } from "@/services/cs/cs.types";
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
  onClose: () => Promise<unknown>;
  onTransfer: (to: string, message: string) => Promise<unknown>;
  onToggleFlag: () => Promise<unknown>;
  /** The first message of an unassigned conversation also takes it over */
  onSend: (text: string) => Promise<unknown>;
}

const STATUS_DOT: Record<ConversationStatus, string> = {
  Waiting: "bg-warning",
  Open: "bg-success",
  Closed: "bg-muted-foreground",
};

function IconAction({
  label,
  children,
  allowed = true,
  reason,
  onClick,
  pressed,
}: {
  label: string;
  children: ReactNode;
  allowed?: boolean;
  reason?: string;
  onClick: () => void;
  pressed?: boolean;
}) {
  if (!allowed)
    return (
      <GuardedButton
        size="icon"
        variant="ghost"
        allowed={false}
        reason={reason}
        aria-label={label}
      >
        {children}
      </GuardedButton>
    );

  return (
    <Tooltip content={label}>
      <Button
        size="icon"
        variant="ghost"
        aria-label={label}
        aria-pressed={pressed}
        onClick={onClick}
      >
        {children}
      </Button>
    </Tooltip>
  );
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
  const unassigned = c.status === "Waiting";
  const canCompose = canReply && (isMine || unassigned);
  const canManage = canReply && isMine;
  const manageReason = canReply ? t("chat.replyFirst") : t("chat.noReplyRight");

  const placeholder =
    c.status === "Closed"
      ? t("chat.closedPlaceholder")
      : !canReply
        ? t("chat.noReplyRight")
        : unassigned
          ? t("chat.takeOverPlaceholder")
          : isMine
            ? t("chat.writeReply")
            : t("chat.handledBy", { name: c.assignee ?? "" });

  const hint = unassigned ? t("chat.takeOverHint") : t("chat.composerHint");
  const subline = [
    t(`chat.status${c.status}`),
    c.assignee,
    t("chat.onPage", { page: c.page }),
  ].filter(Boolean);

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
      <header className="flex items-center gap-2 border-b border-border px-4 py-3 text-sm">
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-base font-semibold leading-tight">
            {c.visitor}
          </h2>
          <p className="mt-0.5 flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
            <span
              aria-hidden
              className={`size-2 shrink-0 rounded-full ${STATUS_DOT[c.status]}`}
            />
            <span className="truncate">{subline.join(" · ")}</span>
          </p>
        </div>
        {c.status !== "Closed" ? (
          <>
            <IconAction
              label={t("chat.transferAction")}
              allowed={canManage}
              reason={manageReason}
              onClick={() => setTransferOpen(true)}
            >
              <ArrowRightLeft className="size-4" />
            </IconAction>
            <IconAction
              label={t("chat.close")}
              allowed={canManage}
              reason={manageReason}
              onClick={() => void onClose()}
            >
              <XCircle className="size-4" />
            </IconAction>
          </>
        ) : null}
        <IconAction
          label={c.flagged ? t("chat.removeFlag") : t("chat.flag")}
          pressed={c.flagged}
          onClick={() => void onToggleFlag()}
        >
          <Flag
            className={`size-4 ${c.flagged ? "fill-warning text-warning" : ""}`}
          />
        </IconAction>
      </header>

      {c.handoff && c.handoff.to === me && c.status !== "Closed" ? (
        <div
          role="note"
          className="msg-enter flex gap-3 border-b border-primary/30 bg-primary/10 px-4 py-3 text-sm"
        >
          <ArrowRightLeft className="mt-0.5 size-4 shrink-0 text-primary" />
          <div className="min-w-0 flex-1">
            <p className="font-medium">
              {t("chat.handoffBanner", { name: c.handoff.from })}
              <span className="ml-2 text-xs font-normal text-muted-foreground">
                <RelativeTime date={c.handoff.at} />
              </span>
            </p>
            <p className="mt-0.5 whitespace-pre-wrap break-words text-muted-foreground">
              {c.handoff.message || t("chat.handoffNoMessage")}
            </p>
          </div>
        </div>
      ) : null}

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
        placeholder={placeholder}
        canReply={canReply}
        invite={unassigned && canCompose}
        hint={hint}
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
