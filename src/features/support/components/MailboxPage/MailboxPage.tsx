"use client";

import { useState } from "react";
import {
  Archive,
  ChevronLeft,
  ChevronRight,
  Inbox,
  MailOpen,
  Send,
  ShieldAlert,
  Star,
  Undo2,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  Badge,
  Button,
  ContentPanel,
  EmptyState,
  ErrorState,
  Input,
  LoadingState,
  PageHeader,
  RelativeTime,
  Textarea,
} from "@novacore-ecosystem/frontend-next-shadcn";

import {
  useMailboxActions,
  useMailboxQuery,
  useMailCountsQuery,
  useMailThreadQuery,
  useMailThreadsQuery,
} from "@/features/support/api/support.queries";
import type { MailFolder } from "@/services/cs/cs.types";
import { useCan } from "@/shared/auth";
import { Permissions } from "@/shared/authorization/permissions";
import { errorMessage } from "@/shared/lib/error-message";
import { useToast } from "@/shared/toast";
import { GuardedButton, SampleDataBadge, ViewOnlyBadge } from "@/shared/ui";
import { useT } from "@/shared/i18n";

const FOLDERS: { id: MailFolder; label: string; icon: LucideIcon }[] = [
  { id: "Inbox", label: "mail.folderInbox", icon: Inbox },
  { id: "Sent", label: "mail.folderSent", icon: Send },
  { id: "Archive", label: "mail.folderArchive", icon: Archive },
  { id: "Spam", label: "mail.folderSpam", icon: ShieldAlert },
];

const PAGE_SIZE = 20;

export function MailboxPage() {
  const t = useT();
  const canManage = useCan()(Permissions.Mailbox.Manage);
  const toast = useToast();
  const info = useMailboxQuery();
  const counts = useMailCountsQuery().data;
  const actions = useMailboxActions();
  const [folder, setFolder] = useState<MailFolder>("Inbox");
  const [search, setSearch] = useState("");
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [pageNumber, setPageNumber] = useState(1);
  const [openId, setOpenId] = useState<string | null>(null);
  const [address, setAddress] = useState("");
  const [draft, setDraft] = useState("");
  const threads = useMailThreadsQuery({
    folder,
    search,
    unreadOnly,
    pageNumber,
    pageSize: PAGE_SIZE,
  });
  const thread = useMailThreadQuery(openId).data;
  const mailbox = info.data;
  const page = threads.data;
  const lastPage = page ? Math.max(1, Math.ceil(page.total / PAGE_SIZE)) : 1;

  const run = async (action: () => Promise<unknown>, done?: string) => {
    try {
      await action();
      if (done) toast.success(done);
    } catch (e) {
      toast.error(t("mail.error"), errorMessage(e));
    }
  };

  const open = (id: string, unread: boolean) => {
    setOpenId(id);
    setDraft("");
    if (unread) void actions.markRead.mutateAsync({ id, read: true });
  };

  const changeFolder = (next: MailFolder) => {
    setFolder(next);
    setPageNumber(1);
    setOpenId(null);
  };

  return (
    <>
      <PageHeader
        title={t("mail.title")}
        description={t("mail.description")}
        status={<SampleDataBadge label={t("mail.sample")} />}
        actions={canManage ? null : <ViewOnlyBadge />}
      />
      {info.isLoading ? <LoadingState /> : null}
      {info.isError ? <ErrorState onRetry={() => void info.refetch()} /> : null}
      {mailbox ? (
        <div className="space-y-3">
          <ContentPanel className="flex flex-wrap items-center gap-3 text-sm">
            <Badge variant={mailbox.connected ? "success" : "secondary"}>
              {mailbox.connected ? t("mail.connected") : t("mail.notConnected")}
            </Badge>
            {mailbox.connected ? <span>{mailbox.address}</span> : null}
            {mailbox.connected ? (
              <GuardedButton
                size="sm"
                variant="outline"
                allowed={canManage}
                reason={t("mail.noRight")}
                onClick={() => void actions.disconnect.mutateAsync()}
              >
                {t("mail.disconnect")}
              </GuardedButton>
            ) : (
              <>
                <Input
                  aria-label={t("mail.supportAddress")}
                  className="w-64"
                  disabled={!canManage}
                  placeholder="support@yourshop.com"
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                />
                <GuardedButton
                  size="sm"
                  allowed={canManage}
                  reason={t("mail.noRight")}
                  disabled={actions.connect.isPending}
                  onClick={() =>
                    run(
async () => {
                      await actions.connect.mutateAsync(address);
                      setAddress("");
                    },
t("mail.mailboxConnected"))
                  }
                >
                  {t("mail.connect")}
                </GuardedButton>
              </>
            )}
          </ContentPanel>

          {mailbox.connected ? (
            <div className="grid h-[calc(100dvh-16rem)] min-h-[28rem] overflow-hidden rounded-lg border border-border bg-card md:grid-cols-[12rem_minmax(0,22rem)_minmax(0,1fr)]">
              <nav className="hidden border-r border-border p-2 md:block">
                {FOLDERS.map(f => {
                  const Icon = f.icon;
                  const unread = counts?.[f.id].unread ?? 0;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => changeFolder(f.id)}
                      className={`flex w-full items-center gap-2 rounded-md px-2 py-2 text-sm ${
                        folder === f.id
                          ? "bg-primary/10 font-medium text-primary"
                          : "hover:bg-accent"
                      }`}
                    >
                      <Icon className="size-4" />
                      {t(f.label)}
                      <span className="ml-auto text-xs text-muted-foreground">
                        {unread > 0 ? (
                          <Badge variant="info">{unread}</Badge>
                        ) : (
                          (counts?.[f.id].total ?? "")
                        )}
                      </span>
                    </button>
                  );
                })}
              </nav>

              <section className="flex min-h-0 flex-col border-r border-border">
                <div className="space-y-2 border-b border-border p-3">
                  <Input
                    aria-label={t("mail.searchEmail")}
                    placeholder={t(
"mail.searchFolder",
{
                      folder: t(`mail.folder${folder}`).toLowerCase(),
                    })}
                    value={search}
                    onChange={event => {
                      setSearch(event.target.value);
                      setPageNumber(1);
                    }}
                  />
                  <label className="flex items-center gap-2 text-xs text-muted-foreground">
                    <input
                      type="checkbox"
                      checked={unreadOnly}
                      onChange={event => {
                        setUnreadOnly(event.target.checked);
                        setPageNumber(1);
                      }}
                    />
                    {t("mail.unreadOnly")}
                  </label>
                </div>
                <ul className="min-h-0 flex-1 divide-y divide-border overflow-y-auto">
                  {page && page.items.length === 0 ? (
                    <li>
                      <EmptyState title={t("mail.noEmail")} />
                    </li>
                  ) : null}
                  {page?.items.map(t => (
                    <li key={t.id}>
                      <button
                        type="button"
                        onClick={() => open(t.id, t.unread)}
                        className={`block w-full px-3 py-2.5 text-left text-sm ${
                          t.id === openId ? "bg-accent" : "hover:bg-accent/50"
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span
                            className={`min-w-0 flex-1 truncate ${t.unread ? "font-semibold" : ""}`}
                          >
                            {t.from}
                          </span>
                          {t.starred ? (
                            <Star className="size-3 fill-warning text-warning" />
                          ) : null}
                          <span className="shrink-0 text-xs text-muted-foreground">
                            <RelativeTime date={t.receivedAt} />
                          </span>
                        </span>
                        <span
                          className={`block truncate ${t.unread ? "font-medium" : ""}`}
                        >
                          {t.subject}
                        </span>
                        <span className="block truncate text-xs text-muted-foreground">
                          {t.snippet}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
                <div className="flex items-center justify-between border-t border-border px-3 py-2 text-xs text-muted-foreground">
                  <span>
                    {page && page.total > 0
                      ? t(
"mail.range",
{
                          from: (pageNumber - 1) * PAGE_SIZE + 1,
                          to: Math.min(pageNumber * PAGE_SIZE, page.total),
                          total: page.total,
                        })
                      : t("mail.zeroEmails")}
                  </span>
                  <span className="flex gap-1">
                    <Button
                      size="sm"
                      variant="outline"
                      aria-label={t("mail.previousPage")}
                      disabled={pageNumber <= 1}
                      onClick={() => setPageNumber(n => n - 1)}
                    >
                      <ChevronLeft className="size-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      aria-label={t("mail.nextPage")}
                      disabled={pageNumber >= lastPage}
                      onClick={() => setPageNumber(n => n + 1)}
                    >
                      <ChevronRight className="size-4" />
                    </Button>
                  </span>
                </div>
              </section>

              <section className="flex min-h-0 min-w-0 flex-col">
                {thread ? (
                  <>
                    <header className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-3">
                      <h2 className="min-w-0 flex-1 truncate font-semibold">
                        {thread.subject}
                      </h2>
                      <Button
                        size="sm"
                        variant="outline"
                        aria-label={
                          thread.starred ? t("mail.removeStar") : t("mail.star")
                        }
                        onClick={() =>
                          void actions.toggleStar.mutateAsync(thread.id)
                        }
                      >
                        <Star
                          className={`size-4 ${thread.starred ? "fill-warning text-warning" : ""}`}
                        />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          void actions.markRead.mutateAsync({
                            id: thread.id,
                            read: false,
                          })
                        }
                      >
                        <MailOpen className="size-4" /> {t("mail.markUnread")}
                      </Button>
                      {thread.folder === "Inbox" ? (
                        <>
                          <GuardedButton
                            size="sm"
                            variant="outline"
                            allowed={canManage}
                            reason={t("mail.noRight")}
                            onClick={() =>
                              run(
                                () =>
                                  actions.move.mutateAsync({
                                    id: thread.id,
                                    folder: "Archive",
                                  }),
                                t("mail.archived"))
                            }
                          >
                            <Archive className="size-4" /> {t("mail.archive")}
                          </GuardedButton>
                          <GuardedButton
                            size="sm"
                            variant="outline"
                            allowed={canManage}
                            reason={t("mail.noRight")}
                            onClick={() =>
                              run(
                                () =>
                                  actions.move.mutateAsync({
                                    id: thread.id,
                                    folder: "Spam",
                                  }),
                                t("mail.movedSpam"))
                            }
                          >
                            <ShieldAlert className="size-4" /> {t("mail.spam")}
                          </GuardedButton>
                        </>
                      ) : (
                        <GuardedButton
                          size="sm"
                          variant="outline"
                          allowed={canManage}
                          reason={t("mail.noRight")}
                          onClick={() =>
                            run(
                              () =>
                                actions.move.mutateAsync({
                                  id: thread.id,
                                  folder: "Inbox",
                                }),
                              t("mail.movedInbox"))
                          }
                        >
                          <Undo2 className="size-4" /> {t("mail.moveToInbox")}
                        </GuardedButton>
                      )}
                    </header>
                    <ol className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4 text-sm">
                      {thread.messages.map(m => (
                        <li
                          key={m.id}
                          className={`rounded-lg border border-border p-3 ${m.outgoing ? "bg-primary/5" : ""}`}
                        >
                          <p className="mb-1 flex items-center gap-2 text-xs text-muted-foreground">
                            <span className="font-medium text-foreground">
                              {m.from}
                            </span>
                            to {m.to}
                            <span className="ml-auto">
                              <RelativeTime date={m.at} />
                            </span>
                          </p>
                          {m.body}
                        </li>
                      ))}
                    </ol>
                    <div className="flex items-end gap-2 border-t border-border p-3">
                      <Textarea
                        aria-label={t("mail.reply")}
                        rows={2}
                        disabled={!canManage}
                        placeholder={
                          canManage ? t("mail.writeReply") : t("mail.noRight")
                        }
                        value={draft}
                        onChange={event => setDraft(event.target.value)}
                      />
                      <GuardedButton
                        allowed={canManage}
                        reason={t("mail.noRight")}
                        disabled={!draft.trim() || actions.reply.isPending}
                        onClick={() =>
                          run(
async () => {
                            await actions.reply.mutateAsync({
                              id: thread.id,
                              text: draft,
                            });
                            setDraft("");
                          },
t("mail.replySent"))
                        }
                      >
                        <Send className="size-4" /> Send
                      </GuardedButton>
                    </div>
                  </>
                ) : (
                  <EmptyState
                    title={t("mail.selectEmail")}
                    description={t("mail.selectEmailHint")}
                  />
                )}
              </section>
            </div>
          ) : (
            <EmptyState title={t("mail.connectHint")} />
          )}
        </div>
      ) : null}
    </>
  );
}
