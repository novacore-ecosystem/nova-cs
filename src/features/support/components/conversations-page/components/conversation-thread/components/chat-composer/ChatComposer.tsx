"use client";

import { useLayoutEffect, useRef, type KeyboardEvent } from "react";
import { SendHorizontal } from "lucide-react";

import { GuardedButton } from "@/shared/ui";
import { useT } from "@/shared/i18n";

const MAX_HEIGHT = 160;

interface ChatComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  disabled: boolean;
  sending: boolean;
  placeholder: string;
  canReply: boolean;
  /** Draws attention to the box: a first message takes the conversation over */
  invite?: boolean;
  hint?: string;
}

/** One-line message box that grows with its content; Enter sends */
export function ChatComposer({
  value,
  onChange,
  onSubmit,
  disabled,
  sending,
  placeholder,
  canReply,
  invite = false,
  hint,
}: ChatComposerProps) {
  const t = useT();
  const ref = useRef<HTMLTextAreaElement>(null);
  const empty = !value.trim();

  useLayoutEffect(() => {
    const box = ref.current;
    if (!box) return;

    box.style.height = "auto";
    box.style.height = `${Math.min(box.scrollHeight, MAX_HEIGHT)}px`;
    box.style.overflowY = box.scrollHeight > MAX_HEIGHT ? "auto" : "hidden";
  }, [value]);

  const keyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== "Enter" || event.shiftKey) return;
    // Enter that confirms an IME composition must not send
    if (event.nativeEvent.isComposing) return;

    event.preventDefault();
    if (!disabled && !empty && !sending) onSubmit();
  };

  return (
    <div className="border-t border-border p-3">
      <div
        className={`flex items-end gap-2 rounded-2xl border border-input bg-background py-1.5 pl-4 pr-1.5 transition-colors focus-within:border-ring focus-within:ring-1 focus-within:ring-ring ${disabled ? "opacity-60" : ""} ${invite ? "composer-invite" : ""}`}
      >
        <textarea
          ref={ref}
          rows={1}
          aria-label={t("chat.message")}
          value={value}
          disabled={disabled}
          placeholder={placeholder}
          onChange={event => onChange(event.target.value)}
          onKeyDown={keyDown}
          className="max-h-40 min-h-[1.75rem] flex-1 resize-none self-center bg-transparent py-1 text-sm leading-6 outline-none transition-[height] duration-150 placeholder:text-muted-foreground disabled:cursor-not-allowed"
        />
        <GuardedButton
          size="icon"
          allowed={canReply}
          reason={t("chat.noReplyRight")}
          aria-label={t("chat.sendShort")}
          disabled={disabled || empty || sending}
          onClick={onSubmit}
          className="size-8 shrink-0 rounded-full"
        >
          <SendHorizontal className="size-4" />
        </GuardedButton>
      </div>
      {disabled || !hint ? null : (
        <p className="mt-1 px-2 text-xs text-muted-foreground">{hint}</p>
      )}
    </div>
  );
}
