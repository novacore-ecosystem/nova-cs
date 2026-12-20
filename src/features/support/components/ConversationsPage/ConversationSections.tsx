"use client";

import { useState } from "react";
import { FileText, Info, Search, StickyNote, Tag, X } from "lucide-react";
import {
  Badge,
  Button,
  Input,
  RelativeTime,
  Textarea,
} from "@novacore-ecosystem/frontend-next-shadcn";

import type { Conversation } from "@/services/cs/cs.types";
import type { AsideSection } from "@/shared/chat-layout";
import { GuardedButton } from "@/shared/ui";

interface SectionContext {
  conversation: Conversation;
  canWrite: boolean;
  onAddNote: (text: string) => Promise<unknown>;
  onSetTags: (tags: string[]) => Promise<unknown>;
  onJumpTo: (messageId: string) => void;
}

function Row({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-sm">{children}</dd>
    </div>
  );
}

function InfoSection({ conversation: c }: SectionContext) {
  return (
    <dl className="space-y-3">
      <Row label="Visitor">{c.visitor}</Row>
      <Row label="Email">{c.email || "Not given"}</Row>
      <Row label="Opened on">{c.page}</Row>
      <Row label="Assigned to">{c.assignee ?? "Nobody yet"}</Row>
      <Row label="Status">
        <Badge variant="secondary">{c.status}</Badge>
      </Row>
      <Row label="Messages">{c.messages.length}</Row>
      <Row label="Last activity">
        <RelativeTime date={c.updatedAt} />
      </Row>
    </dl>
  );
}

function SearchSection({ conversation, onJumpTo }: SectionContext) {
  const [term, setTerm] = useState("");
  const needle = term.trim().toLowerCase();
  const hits = needle
    ? conversation.messages.filter(m => m.text.toLowerCase().includes(needle))
    : [];
  return (
    <div className="space-y-3">
      <Input
        aria-label="Search in this conversation"
        placeholder="Find a message"
        value={term}
        onChange={event => setTerm(event.target.value)}
      />
      {needle && hits.length === 0 ? (
        <p className="text-sm text-muted-foreground">No message matches.</p>
      ) : null}
      <ul className="space-y-2">
        {hits.map(m => (
          <li key={m.id}>
            <button
              type="button"
              onClick={() => onJumpTo(m.id)}
              className="w-full rounded-md border border-border p-2 text-left text-sm hover:bg-accent"
            >
              <span className="block text-xs text-muted-foreground">
                {m.author} · <RelativeTime date={m.at} />
              </span>
              {m.text}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function FilesSection({ conversation }: SectionContext) {
  if (conversation.files.length === 0)
    return (
      <p className="text-sm text-muted-foreground">
        Nothing was shared in this conversation.
      </p>
    );

  return (
    <ul className="space-y-2">
      {conversation.files.map(f => (
        <li
          key={f.id}
          className="flex items-center gap-3 rounded-md border border-border p-2 text-sm"
        >
          <FileText className="size-5 shrink-0 text-muted-foreground" />
          <span className="min-w-0 flex-1">
            <span className="block truncate font-medium">{f.name}</span>
            <span className="text-xs text-muted-foreground">
              {f.sizeKb} KB · {f.sentBy}
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}

function NotesSection({ conversation, canWrite, onAddNote }: SectionContext) {
  const [text, setText] = useState("");
  return (
    <div className="space-y-3">
      <Textarea
        aria-label="New internal note"
        rows={3}
        placeholder="Only your team sees notes"
        value={text}
        disabled={!canWrite}
        onChange={event => setText(event.target.value)}
      />
      <GuardedButton
        size="sm"
        allowed={canWrite}
        reason="Needs permission to reply to customers"
        disabled={!text.trim()}
        onClick={async () => {
          await onAddNote(text);
          setText("");
        }}
      >
        Add note
      </GuardedButton>
      <ul className="space-y-2">
        {conversation.notes.map(n => (
          <li
            key={n.id}
            className="rounded-md border border-warning/40 bg-warning/10 p-2 text-sm"
          >
            {n.text}
            <span className="mt-1 block text-xs text-muted-foreground">
              {n.author} · <RelativeTime date={n.at} />
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function TagsSection({ conversation, canWrite, onSetTags }: SectionContext) {
  const [draft, setDraft] = useState("");
  const add = async () => {
    const value = draft.trim().toLowerCase();
    if (!value) return;

    await onSetTags([...conversation.tags, value]);
    setDraft("");
  };
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {conversation.tags.length === 0 ? (
          <span className="text-sm text-muted-foreground">No tags yet.</span>
        ) : null}
        {conversation.tags.map(tag => (
          <Badge key={tag} variant="secondary" className="gap-1">
            {tag}
            {canWrite ? (
              <button
                type="button"
                aria-label={`Remove ${tag}`}
                onClick={() =>
                  void onSetTags(conversation.tags.filter(t => t !== tag))
                }
              >
                <X className="size-3" />
              </button>
            ) : null}
          </Badge>
        ))}
      </div>
      <div className="flex gap-2">
        <Input
          aria-label="New tag"
          placeholder="Add a tag"
          value={draft}
          disabled={!canWrite}
          onChange={event => setDraft(event.target.value)}
          onKeyDown={event => event.key === "Enter" && void add()}
        />
        <Button
          size="sm"
          variant="outline"
          disabled={!canWrite || !draft.trim()}
          onClick={() => void add()}
        >
          Add
        </Button>
      </div>
    </div>
  );
}

/**
 * Tools of the conversation rail. Adding a tool means adding one entry here;
 * the layout around it stays the same
 */
export function buildConversationSections(
  context: SectionContext,
): AsideSection[] {
  const { conversation } = context;
  return [
    {
      id: "info",
      label: "Conversation info",
      icon: Info,
      content: <InfoSection {...context} />,
    },
    {
      id: "search",
      label: "Search in conversation",
      icon: Search,
      content: <SearchSection {...context} />,
    },
    {
      id: "files",
      label: "Shared files",
      icon: FileText,
      badge: conversation.files.length,
      content: <FilesSection {...context} />,
    },
    {
      id: "notes",
      label: "Internal notes",
      icon: StickyNote,
      badge: conversation.notes.length,
      content: <NotesSection {...context} />,
    },
    {
      id: "tags",
      label: "Tags",
      icon: Tag,
      badge: conversation.tags.length,
      content: <TagsSection {...context} />,
    },
  ];
}
