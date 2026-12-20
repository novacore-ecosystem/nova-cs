"use client";

import { useEffect, useRef, useState } from "react";
import { Flag, Send } from "lucide-react";
import {
  Badge,
  Select,
  Textarea,
} from "@novacore-ecosystem/frontend-next-shadcn";

import type { Conversation } from "@/services/cs/cs.types";
import { GuardedButton } from "@/shared/ui";

interface ConversationThreadProps {
  conversation: Conversation;
  me: string;
  canReply: boolean;
  team: string[];
  highlightId: string | null;
  onAccept: () => Promise<unknown>;
  onClose: () => Promise<unknown>;
  onTransfer: (to: string) => Promise<unknown>;
  onToggleFlag: () => Promise<unknown>;
  onSend: (text: string) => Promise<unknown>;
}

const NO_REPLY_RIGHT = "Needs permission to reply to customers";

export function ConversationThread({
  conversation: c,
  me,
  canReply,
  team,
  highlightId,
  onAccept,
  onClose,
  onTransfer,
  onToggleFlag,
  onSend,
}: ConversationThreadProps) {
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLLIElement>(null);
  const isMine = c.assignee === me && c.status === "Open";
  const canCompose = canReply && isMine;
  const placeholder =
    c.status === "Closed"
      ? "This conversation is closed"
      : !canReply
        ? NO_REPLY_RIGHT
        : "Accept the conversation to reply";

  useEffect(
    () => endRef.current?.scrollIntoView({ block: "end" }),
    [c.id, c.messages.length]);

  useEffect(
    () => {
      if (highlightId)
        document
          .getElementById(`msg-${highlightId}`)
          ?.scrollIntoView({ block: "center", behavior: "smooth" });
    },
    [highlightId]);

  const send = async () => {
    setSending(true);
    try {
      await onSend(text);
      setText("");
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <header className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-3 text-sm">
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-2 font-semibold">
            {c.visitor}
            <Badge variant={c.status === "Waiting" ? "warning" : "secondary"}>
              {c.status === "Waiting" ? "Unassigned" : c.status}
            </Badge>
          </p>
          <p className="truncate text-xs text-muted-foreground">
            On {c.page}
            {c.assignee ? ` · ${c.assignee}` : ""}
          </p>
        </div>
        <GuardedButton
          size="sm"
          variant="outline"
          allowed
          aria-label={c.flagged ? "Remove flag" : "Flag"}
          onClick={() => void onToggleFlag()}
        >
          <Flag className={`size-4 ${c.flagged ? "text-warning" : ""}`} />
        </GuardedButton>
        {c.status === "Waiting" ? (
          <GuardedButton
            size="sm"
            allowed={canReply}
            reason={NO_REPLY_RIGHT}
            onClick={() => void onAccept()}
          >
            Accept
          </GuardedButton>
        ) : null}
        {c.status !== "Closed" ? (
          <>
            <Select
              className="h-8 w-36"
              placeholder="Transfer to"
              disabled={!canCompose}
              value=""
              onValueChange={value => void onTransfer(value)}
              options={team
                .filter(name => name !== me)
                .map(name => ({ value: name, label: name }))}
            />
            <GuardedButton
              size="sm"
              variant="outline"
              allowed={canCompose}
              reason={
                canReply ? "Accept the conversation first" : NO_REPLY_RIGHT
              }
              onClick={() => void onClose()}
            >
              Close
            </GuardedButton>
          </>
        ) : null}
      </header>

      <ol className="min-h-0 flex-1 space-y-2 overflow-y-auto p-4 text-sm">
        {c.messages.map(m => (
          <li
            id={`msg-${m.id}`}
            key={m.id}
            className={
              m.from === "system"
                ? "text-center text-xs text-muted-foreground"
                : m.from === "agent"
                  ? `ml-auto max-w-[75%] rounded-2xl rounded-br-sm bg-primary px-3 py-2 text-primary-foreground ${highlightId === m.id ? "ring-2 ring-warning" : ""}`
                  : `max-w-[75%] rounded-2xl rounded-bl-sm bg-muted px-3 py-2 ${highlightId === m.id ? "ring-2 ring-warning" : ""}`
            }
          >
            {m.text}
          </li>
        ))}
        <li ref={endRef} aria-hidden />
      </ol>

      <div className="flex items-end gap-2 border-t border-border p-3">
        <Textarea
          aria-label="Message"
          rows={2}
          value={text}
          disabled={!canCompose}
          placeholder={canCompose ? "Write a reply" : placeholder}
          onChange={event => setText(event.target.value)}
          onKeyDown={event => {
            if (event.key === "Enter" && (event.ctrlKey || event.metaKey))
              void send();
          }}
        />
        <GuardedButton
          allowed={canReply}
          reason={NO_REPLY_RIGHT}
          disabled={!canCompose || !text.trim() || sending}
          onClick={() => void send()}
        >
          <Send className="size-4" /> Send
        </GuardedButton>
      </div>
    </>
  );
}
