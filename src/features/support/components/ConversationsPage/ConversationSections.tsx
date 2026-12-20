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
import { useT } from "@/shared/i18n";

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
  const t = useT();
  return (
    <dl className="space-y-3">
      <Row label={t("chat.visitor")}>{c.visitor}</Row>
      <Row label={t("chat.email")}>{c.email || t("chat.notGiven")}</Row>
      <Row label={t("chat.openedOn")}>{c.page}</Row>
      <Row label={t("chat.assignedTo")}>{c.assignee ?? t("chat.nobody")}</Row>
      <Row label={t("chat.status")}>
        <Badge variant="secondary">
          {t(`chat.status${c.status === "Waiting" ? "Waiting" : c.status}`)}
        </Badge>
      </Row>
      <Row label={t("chat.messages")}>{c.messages.length}</Row>
      <Row label={t("chat.lastActivity")}>
        <RelativeTime date={c.updatedAt} />
      </Row>
    </dl>
  );
}

function SearchSection({ conversation, onJumpTo }: SectionContext) {
  const t = useT();
  const [term, setTerm] = useState("");
  const needle = term.trim().toLowerCase();
  const hits = needle
    ? conversation.messages.filter(m => m.text.toLowerCase().includes(needle))
    : [];
  return (
    <div className="space-y-3">
      <Input
        aria-label={t("chat.searchIn")}
        placeholder={t("chat.findMessage")}
        value={term}
        onChange={event => setTerm(event.target.value)}
      />
      {needle && hits.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          {t("chat.noMessageMatch")}
        </p>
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
  const t = useT();
  if (conversation.files.length === 0)
    return (
      <p className="text-sm text-muted-foreground">{t("chat.nothingShared")}</p>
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
  const t = useT();
  const [text, setText] = useState("");
  return (
    <div className="space-y-3">
      <Textarea
        aria-label={t("chat.newNote")}
        rows={3}
        placeholder={t("chat.notesHint")}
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
        {t("chat.addNote")}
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
  const t = useT();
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
          <span className="text-sm text-muted-foreground">
            {t("chat.noTags")}
          </span>
        ) : null}
        {conversation.tags.map(tag => (
          <Badge key={tag} variant="secondary" className="gap-1">
            {tag}
            {canWrite ? (
              <button
                type="button"
                aria-label={t("chat.removeTag", { tag })}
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
          aria-label={t("chat.newTag")}
          placeholder={t("chat.addTag")}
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
          {t("chat.add")}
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
      label: "chat.sectionInfo",
      icon: Info,
      content: <InfoSection {...context} />,
    },
    {
      id: "search",
      label: "chat.sectionSearch",
      icon: Search,
      content: <SearchSection {...context} />,
    },
    {
      id: "files",
      label: "chat.sectionFiles",
      icon: FileText,
      badge: conversation.files.length,
      content: <FilesSection {...context} />,
    },
    {
      id: "notes",
      label: "chat.sectionNotes",
      icon: StickyNote,
      badge: conversation.notes.length,
      content: <NotesSection {...context} />,
    },
    {
      id: "tags",
      label: "chat.sectionTags",
      icon: Tag,
      badge: conversation.tags.length,
      content: <TagsSection {...context} />,
    },
  ];
}
