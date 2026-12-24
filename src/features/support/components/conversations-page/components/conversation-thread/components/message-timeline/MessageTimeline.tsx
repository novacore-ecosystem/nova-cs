"use client";

import { ArrowDown } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";

import type { ChatMessage as DemoMessage } from "@/services/cs/cs.types";
import { useT } from "@/shared/i18n";

import { MessageBlock } from "./components/message-block";
import { useMessageTimeline } from "./useMessageTimeline";

export interface MessageTimelineProps {
  conversationId: string;
  agent: string;
  highlightId: string | null;
  /** Demo conversations carry their messages; real ones arrive through events */
  demoMessages?: DemoMessage[];
  /** Shown after the last message, e.g. a typing bubble */
  footer?: ReactNode;
}

export function MessageTimeline({
  conversationId,
  agent,
  highlightId,
  demoMessages,
  footer,
}: MessageTimelineProps) {
  const t = useT();
  const {
    blocks,
    pending,
    hasOlder,
    isEmpty,
    isLoading,
    error,
    unseen,
    baselineSequence,
    selfId,
    scroller,
    onScroll,
    loadOlder,
    measure,
    heightOf,
    scrollToEnd,
    onReact,
    pinnedIds,
    onTogglePin,
    onRecall,
    onResend,
  } = useMessageTimeline(conversationId, agent, demoMessages);
  const top = useRef<HTMLDivElement>(null);

  // Older messages load when the top of the list comes into view
  useEffect(() => {
    const el = top.current;
    const root = scroller.current;
    if (!el || !root || !hasOlder) return;

    const observer = new IntersectionObserver(
      entries => {
        if (entries[0]?.isIntersecting) void loadOlder();
      },
      { root, rootMargin: "200px 0px 0px 0px" });
    observer.observe(el);

    return () => observer.disconnect();
  }, [hasOlder, loadOlder, scroller, blocks.length]);

  return (
    <div className="relative min-h-0 flex-1">
      <div
        ref={scroller}
        onScroll={onScroll}
        className="h-full space-y-2 overflow-y-auto p-4 text-sm"
        style={{ overflowAnchor: "none" }}
      >
        <div ref={top} aria-hidden className="h-px" />
        {isLoading && !error ? (
          <p className="text-center text-xs text-muted-foreground">
            {t("chat.loadingMessages")}
          </p>
        ) : null}
        {error ? (
          <p role="alert" className="text-center text-xs text-destructive">
            {t("chat.timelineError")}
          </p>
        ) : null}
        {isEmpty ? (
          <p className="text-center text-xs text-muted-foreground">
            {t("chat.noMessages")}
          </p>
        ) : null}

        {blocks.map(block => (
          <MessageBlock
            key={block.id}
            block={block}
            baselineSequence={baselineSequence}
            highlightId={highlightId}
            selfId={selfId}
            cachedHeight={heightOf(block.id)}
            onMeasure={measure}
            onReact={onReact}
            onRecall={onRecall}
            pinnedIds={pinnedIds}
            onTogglePin={onTogglePin}
          />
        ))}

        {pending.length > 0 ? (
          <ol className="space-y-2">
            {pending.map(p => (
              <li
                key={p.clientMessageId}
                className="msg-enter ml-auto w-fit max-w-[75%] whitespace-pre-wrap break-words rounded-2xl rounded-br-sm bg-primary/70 px-3 py-2 text-primary-foreground"
              >
                {p.content}
                {p.state === "failed" ? (
                  <button
                    type="button"
                    onClick={() => void onResend(p.clientMessageId)}
                    className="ml-2 text-xs underline"
                  >
                    {t("chat.retrySend")}
                  </button>
                ) : null}
              </li>
            ))}
          </ol>
        ) : null}
        {footer}
      </div>

      {unseen > 0 ? (
        <button
          type="button"
          onClick={scrollToEnd}
          className="msg-enter absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full bg-primary px-3 py-1 text-xs text-primary-foreground shadow-lg"
        >
          <ArrowDown className="size-3.5" />
          {t("chat.newMessages", { count: unseen })}
        </button>
      ) : null}
    </div>
  );
}
