"use client";

import { Flag } from "lucide-react";
import {
  Badge,
  EmptyState,
  Input,
  RelativeTime,
} from "@novacore-ecosystem/frontend-next-shadcn";

import type {
  Conversation,
  ConversationCounts,
  ConversationTab,
} from "@/services/cs/cs.types";

export const TABS: { id: ConversationTab; label: string }[] = [
  { id: "Unassigned", label: "Unassigned" },
  { id: "Mine", label: "Mine" },
  { id: "Open", label: "All open" },
  { id: "Closed", label: "Closed" },
  { id: "Flagged", label: "Flagged" },
];

interface ConversationListProps {
  tab: ConversationTab;
  onTabChange: (tab: ConversationTab) => void;
  counts: ConversationCounts | undefined;
  search: string;
  onSearchChange: (value: string) => void;
  items: Conversation[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

const initials = (name: string) =>
  name
    .split(" ")
    .map(part => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

export function ConversationList({
  tab,
  onTabChange,
  counts,
  search,
  onSearchChange,
  items,
  selectedId,
  onSelect,
}: ConversationListProps) {
  return (
    <>
      <div className="space-y-2 border-b border-border p-3">
        <div className="flex flex-wrap gap-1" role="tablist">
          {TABS.map(t => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => onTabChange(t.id)}
              className={`flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium transition-colors ${
                tab === t.id
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:bg-accent"
              }`}
            >
              {t.label}
              <span
                className={`rounded-full px-1.5 text-[10px] ${
                  tab === t.id ? "bg-primary-foreground/20" : "bg-muted"
                }`}
              >
                {counts?.[t.id] ?? 0}
              </span>
            </button>
          ))}
        </div>
        <Input
          aria-label="Search conversations"
          placeholder="Search by name, page or tag"
          value={search}
          onChange={event => onSearchChange(event.target.value)}
        />
      </div>
      <ul className="min-h-0 flex-1 divide-y divide-border overflow-y-auto">
        {items.length === 0 ? (
          <li>
            <EmptyState title="Nothing here" />
          </li>
        ) : null}
        {items.map(c => (
          <li key={c.id}>
            <button
              type="button"
              onClick={() => onSelect(c.id)}
              className={`flex w-full items-start gap-3 px-3 py-3 text-left text-sm transition-colors ${
                c.id === selectedId ? "bg-accent" : "hover:bg-accent/50"
              }`}
            >
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-semibold">
                {initials(c.visitor)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5">
                  <span
                    className={`truncate ${c.unread ? "font-semibold" : "font-medium"}`}
                  >
                    {c.visitor}
                  </span>
                  {c.flagged ? (
                    <Flag className="size-3 shrink-0 text-warning" />
                  ) : null}
                  <span className="ml-auto shrink-0 text-xs text-muted-foreground">
                    <RelativeTime date={c.updatedAt} />
                  </span>
                </span>
                <span className="mt-0.5 flex items-center gap-2">
                  <span
                    className={`block min-w-0 flex-1 truncate text-xs ${c.unread ? "text-foreground" : "text-muted-foreground"}`}
                  >
                    {c.messages.at(-1)?.text}
                  </span>
                  {c.unread ? (
                    <span className="min-w-5 rounded-full bg-primary px-1.5 text-center text-[10px] leading-5 text-primary-foreground">
                      {c.unread}
                    </span>
                  ) : null}
                </span>
                <span className="mt-1 flex flex-wrap items-center gap-1">
                  {c.status === "Waiting" ? (
                    <Badge variant="warning">Unassigned</Badge>
                  ) : (
                    <span className="text-[11px] text-muted-foreground">
                      {c.assignee ?? ""}
                    </span>
                  )}
                  {c.tags.slice(0, 2).map(tag => (
                    <Badge key={tag} variant="outline">
                      {tag}
                    </Badge>
                  ))}
                  {c.tags.length > 2 ? (
                    <Badge variant="secondary">+{c.tags.length - 2}</Badge>
                  ) : null}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
