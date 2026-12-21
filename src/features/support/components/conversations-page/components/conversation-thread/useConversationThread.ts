"use client";

import { useEffect, useRef, useState } from "react";

import { useT } from "@/shared/i18n";

import type { ConversationThreadProps } from "./ConversationThread";

export function useConversationThread({
  conversation: c,
  me,
  canReply,
  highlightId,
  visitorTyping,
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

  return {
    text,
    setText,
    sending,
    transferOpen,
    setTransferOpen,
    endRef,
    baseline,
    unassigned,
    canCompose,
    canManage,
    manageReason,
    placeholder,
    hint,
    subline,
    send,
  };
}
