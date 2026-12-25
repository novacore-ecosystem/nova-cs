"use client";

import type {
  ChatMessage,
  ChatReactionType,
} from "@novacore-ecosystem/frontend-foundation/chat";
import { memo } from "react";

import { parseNotice } from "@/shared/chat/chat.notice";
import { useT } from "@/shared/i18n";

import { MessageAttachments } from "./components";

const REACTIONS: { type: ChatReactionType; icon: string }[] = [
  { type: "Like", icon: "👍" },
  { type: "Love", icon: "❤️" },
  { type: "Care", icon: "🥰" },
  { type: "Haha", icon: "😆" },
  { type: "Wow", icon: "😮" },
  { type: "Sad", icon: "😢" },
  { type: "Angry", icon: "😡" },
];

const ICON_OF = Object.fromEntries(
  REACTIONS.map(x => [x.type, x.icon]),
) as Record<ChatReactionType, string>;

export interface MessageBubbleProps {
  message: ChatMessage;
  isNew: boolean;
  highlighted: boolean;
  selfId: string | null;
  onReact: (messageId: string, type: ChatReactionType | null) => unknown;
  onRecall: (messageId: string) => unknown;
  isPinned: boolean;
  onTogglePin?: (messageId: string, pinned: boolean) => unknown;
}

function MessageBubbleView({
  message: m,
  isNew,
  highlighted,
  selfId,
  onReact,
  onRecall,
  isPinned,
  onTogglePin,
}: MessageBubbleProps) {
  const t = useT();
  const isSystem = m.senderType === "System";
  const isMine = m.senderType === "User" || m.senderType === "Agent";
  const isRecalled = m.status === "Recalled";
  const enter = isNew ? "msg-enter " : "";

  if (isSystem) {
    const notice = parseNotice(m.content);
    const text = notice
      ? t(`chat.notice.${notice.key}`, { channel: notice.channel })
      : m.content;

    return (
      <li
        id={`msg-${m.id}`}
        className={`${enter}text-center text-xs text-muted-foreground`}
      >
        {text}
      </li>
    );
  }

  const mine = m.reactions.find(x => x.participantId === selfId)?.type ?? null;
  const counts = m.reactions.reduce<Partial<Record<ChatReactionType, number>>>(
    (all, x) => ({ ...all, [x.type]: (all[x.type] ?? 0) + 1 }),
    {},
  );
  const ring = highlighted ? "ring-2 ring-warning " : "";
  const tone = isMine
    ? "ml-auto rounded-br-sm bg-primary text-primary-foreground"
    : "rounded-bl-sm bg-muted";

  return (
    <li
      id={`msg-${m.id}`}
      className={`${enter}group relative flex max-w-[75%] flex-col ${isMine ? "ml-auto items-end" : "items-start"}`}
    >
      <div
        className={`${ring}${tone} w-fit whitespace-pre-wrap break-words rounded-2xl px-3 py-2 ${isRecalled ? "italic opacity-60" : ""}`}
      >
        {isPinned ? <span aria-label={t("chat.pinned")}>📌 </span> : null}
        {isRecalled ? t("chat.recalled") : m.content}
        {isRecalled ? null : <MessageAttachments attachments={m.attachments} />}
      </div>

      {Object.keys(counts).length > 0 ? (
        <div className="-mt-1.5 flex gap-1 rounded-full border border-border bg-background px-1.5 py-0.5 text-xs shadow-sm">
          {(Object.entries(counts) as [ChatReactionType, number][]).map(
            ([type, count]) => (
              <span key={type} className="reaction-pop">
                {ICON_OF[type]}
                {count > 1 ? <span className="ml-0.5">{count}</span> : null}
              </span>
            ),
          )}
        </div>
      ) : null}

      {!isRecalled ? (
        <div
          className={`absolute -top-3 z-10 hidden gap-0.5 rounded-full border border-border bg-background px-1 py-0.5 shadow-md group-hover:flex group-focus-within:flex ${isMine ? "right-0" : "left-0"}`}
        >
          {REACTIONS.map(r => (
            <button
              key={r.type}
              type="button"
              aria-label={r.type}
              aria-pressed={mine === r.type}
              onClick={() =>
                void onReact(m.id, mine === r.type ? null : r.type)
              }
              className={`rounded-full px-1 text-sm transition-transform hover:scale-125 ${mine === r.type ? "bg-accent" : ""}`}
            >
              {r.icon}
            </button>
          ))}
          {onTogglePin ? (
            <button
              type="button"
              onClick={() => void onTogglePin(m.id, isPinned)}
              className="rounded-full px-2 text-xs text-muted-foreground hover:text-foreground"
            >
              {isPinned ? t("chat.unpin") : t("chat.pin")}
            </button>
          ) : null}
          {isMine ? (
            <button
              type="button"
              onClick={() => void onRecall(m.id)}
              className="rounded-full px-2 text-xs text-muted-foreground hover:text-destructive"
            >
              {t("chat.recall")}
            </button>
          ) : null}
        </div>
      ) : null}
    </li>
  );
}

export const MessageBubble = memo(MessageBubbleView);
