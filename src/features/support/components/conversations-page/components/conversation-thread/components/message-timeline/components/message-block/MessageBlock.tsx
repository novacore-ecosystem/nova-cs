"use client";

import type {
  ChatBlock,
  ChatReactionType,
} from "@novacore-ecosystem/frontend-foundation/chat";
import { memo, useEffect, useRef } from "react";

import { MessageBubble } from "../message-bubble";

export interface MessageBlockProps {
  block: ChatBlock;
  /** Messages with a sequence above this animate in */
  baselineSequence: number;
  highlightId: string | null;
  selfId: string | null;
  cachedHeight: number | undefined;
  onMeasure: (blockId: string, height: number) => void;
  onReact: (messageId: string, type: ChatReactionType | null) => unknown;
  onRecall: (messageId: string) => unknown;
  pinnedIds: Set<string>;
  onTogglePin?: (messageId: string, pinned: boolean) => unknown;
}

/**
 * One page of messages. It is memoised on the block object, so a change elsewhere in the
 * conversation does not render it, and its measured height is kept so the browser can skip
 * painting it while it is off screen without the scroll bar jumping.
 */
function MessageBlockView({
  block,
  baselineSequence,
  highlightId,
  selfId,
  cachedHeight,
  onMeasure,
  onReact,
  onRecall,
  pinnedIds,
  onTogglePin,
}: MessageBlockProps) {
  const ref = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new ResizeObserver(entries => {
      const height = entries[0]?.contentRect.height;
      if (height) onMeasure(block.id, height);
    });
    observer.observe(el);

    return () => observer.disconnect();
  }, [block.id, onMeasure]);

  return (
    <ol
      ref={ref}
      className="space-y-2"
      style={{
        contentVisibility: "auto",
        containIntrinsicSize: `auto ${cachedHeight ?? block.messages.length * 44}px`,
      }}
    >
      {block.messages.map(m => (
        <MessageBubble
          key={m.id}
          message={m}
          isNew={m.sequence > baselineSequence}
          highlighted={highlightId === m.id}
          selfId={selfId}
          onReact={onReact}
          onRecall={onRecall}
          isPinned={pinnedIds.has(m.id)}
          onTogglePin={onTogglePin}
        />
      ))}
    </ol>
  );
}

export const MessageBlock = memo(MessageBlockView);
