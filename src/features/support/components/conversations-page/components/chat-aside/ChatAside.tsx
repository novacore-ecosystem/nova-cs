"use client";

import { useState, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";

import { useT } from "@/shared/i18n";

export interface AsideSection {
  id: string;
  label: string;
  icon: LucideIcon;
  /** Small counter on the rail icon */
  badge?: number;
  /** False hides the section until the feature is switched on */
  enabled?: boolean;
  content: ReactNode;
}

interface ChatAsideProps {
  sections: AsideSection[];
  /** Section opened first */
  initial?: string;
}

/**
 * Right side of a chat: an icon rail plus one panel. A new feature is one more
 * entry in `sections`; nothing else in the layout moves
 */
export function ChatAside({ sections, initial }: ChatAsideProps) {
  const t = useT();
  const visible = sections.filter(s => s.enabled !== false);
  const [activeId, setActiveId] = useState<string | null>(
    initial ?? visible[0]?.id ?? null,
  );
  const active = visible.find(s => s.id === activeId) ?? null;

  return (
    <div className="flex min-h-0">
      {active ? (
        <div className="flex w-80 min-h-0 flex-col border-l border-border">
          <h3 className="border-b border-border px-4 py-3 text-sm font-semibold">
            {t(active.label)}
          </h3>
          <div className="min-h-0 flex-1 overflow-y-auto p-4">
            {active.content}
          </div>
        </div>
      ) : null}
      <nav
        aria-label={t("chat.conversationTools")}
        className="flex w-12 flex-col items-center gap-1 border-l border-border py-2"
      >
        {visible.map(s => {
          const Icon = s.icon;
          const isActive = s.id === activeId;
          return (
            <button
              key={s.id}
              type="button"
              title={t(s.label)}
              aria-label={t(s.label)}
              aria-pressed={isActive}
              onClick={() => setActiveId(isActive ? null : s.id)}
              className={`relative flex size-9 items-center justify-center rounded-md transition-colors ${
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:bg-accent"
              }`}
            >
              <Icon className="size-4" />
              {s.badge ? (
                <span className="absolute -right-0.5 -top-0.5 min-w-4 rounded-full bg-primary px-1 text-center text-[10px] leading-4 text-primary-foreground">
                  {s.badge}
                </span>
              ) : null}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
