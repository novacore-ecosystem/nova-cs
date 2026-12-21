"use client";

import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";

interface ChatLayoutProps {
  /** Left column: tabs, search and the list of conversations */
  list: ReactNode;
  /** Middle column: header, messages and composer of the open conversation */
  thread: ReactNode;
  /** Right column: the info rail, see ChatAside */
  aside?: ReactNode;
  hasSelection: boolean;
  onBack: () => void;
}

/**
 * Three column chat workspace shared by every chat screen of the suite.
 * Features fill the three slots; the frame never changes. On narrow screens
 * the list and the thread take turns
 */
export function ChatLayout({
  list,
  thread,
  aside,
  hasSelection,
  onBack,
}: ChatLayoutProps) {
  return (
    <div className="grid h-[calc(100dvh-10.5rem)] min-h-[30rem] overflow-hidden rounded-lg border border-border bg-card lg:grid-cols-[22rem_minmax(0,1fr)] xl:grid-cols-[22rem_minmax(0,1fr)_auto]">
      <section
        className={`min-h-0 flex-col border-r border-border ${hasSelection ? "hidden lg:flex" : "flex"}`}
      >
        {list}
      </section>
      <section
        className={`min-h-0 min-w-0 flex-col ${hasSelection ? "flex" : "hidden lg:flex"}`}
      >
        {hasSelection ? (
          <button
            type="button"
            onClick={onBack}
            className="flex items-center gap-1 border-b border-border px-3 py-2 text-sm text-muted-foreground lg:hidden"
          >
            <ArrowLeft className="size-4" /> Back to the list
          </button>
        ) : null}
        {thread}
      </section>
      {aside ? <aside className="hidden min-h-0 xl:flex">{aside}</aside> : null}
    </div>
  );
}
