"use client";

import { useState } from "react";
import {
  Badge,
  Checkbox,
  EmptyState,
  ErrorState,
  Input,
  LoadingState,
  PageHeader,
  Pagination,
  RelativeTime,
  Select,
  StatCard,
  StatCardRow,
} from "@novacore-ecosystem/frontend-next-shadcn";

import {
  useRequestActions,
  useRequestCountsQuery,
  useRequestFormsQuery,
  useRequestsQuery,
} from "@/features/support/api/support.queries";
import { RequestDetailSheet } from "@/features/support/components/RequestsPage/RequestDetailSheet";
import type {
  ContactRequest,
  RequestQuery,
  RequestTab,
} from "@/services/cs/cs.types";
import { useCan, useSessionUser } from "@/shared/auth";
import { Permissions } from "@/shared/authorization/permissions";
import { errorMessage } from "@/shared/lib/error-message";
import { useToast } from "@/shared/toast";
import { GuardedButton, ViewOnlyBadge } from "@/shared/ui";
import { useT } from "@/shared/i18n";

const TABS: { id: RequestTab; label: string }[] = [
  { id: "All", label: "requests.tabAll" },
  { id: "Unseen", label: "requests.tabUnseen" },
  { id: "Awaiting", label: "requests.tabAwaiting" },
  { id: "Replied", label: "requests.tabReplied" },
  { id: "Closed", label: "requests.tabClosed" },
  { id: "NoReply", label: "requests.tabNoReply" },
];

const STATUS_VARIANT = {
  New: "info",
  Assigned: "warning",
  Replied: "success",
  Closed: "secondary",
} as const;

const AGENT_FILTER = ["Dana Lee", "Leo Nguyen", "Noa Vo", "Mina Tran"];

const DEFAULT_QUERY: RequestQuery = {
  tab: "All",
  search: "",
  form: "",
  assignee: "",
  from: "",
  to: "",
  sort: "newest",
  pageNumber: 1,
  pageSize: 20,
};

export function RequestsPage() {
  const t = useT();
  const user = useSessionUser();
  const toast = useToast();
  const canManage = useCan()(Permissions.Request.Manage);
  const actions = useRequestActions(user.name);
  const counts = useRequestCountsQuery().data;
  const forms = useRequestFormsQuery().data ?? [];
  const [query, setQuery] = useState<RequestQuery>(DEFAULT_QUERY);
  const [selected, setSelected] = useState<string[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);
  const requests = useRequestsQuery(query);
  const page = requests.data;
  const open = page?.items.find(r => r.id === openId) ?? null;

  const change = (patch: Partial<RequestQuery>) => {
    setQuery(current => ({ ...current, pageNumber: 1, ...patch }));
    setSelected([]);
  };

  const run = async (action: () => Promise<unknown>, done?: string) => {
    try {
      await action();
      if (done) toast.success(done);
    } catch (e) {
      toast.error(t("requests.error"), errorMessage(e));
    }
  };

  const allOnPage =
    !!page &&
    page.items.length > 0 &&
    page.items.every(r => selected.includes(r.id));
  const toggleAll = () =>
    setSelected(allOnPage ? [] : (page?.items ?? []).map(r => r.id));
  const toggleOne = (id: string) =>
    setSelected(list =>
      list.includes(id) ? list.filter(x => x !== id) : [...list, id],
    );

  const bulk = (action: "seen" | "assign" | "close", done: string) =>
    run(
      async () => {
        await actions.bulk.mutateAsync({ ids: selected, action });
        setSelected([]);
      },
      done);

  const isFiltered = !!(
    query.search ||
    query.form ||
    query.assignee ||
    query.from ||
    query.to
  );

  return (
    <>
      <PageHeader
        title={t("requests.title")}
        description={t("requests.description")}
        actions={canManage ? null : <ViewOnlyBadge />}
      />

      <StatCardRow className="mb-4">
        <StatCard
          label={t("requests.unseen")}
          value={counts?.Unseen ?? "-"}
          tone="info"
        />
        <StatCard
          label={t("requests.awaiting")}
          value={counts?.Awaiting ?? "-"}
          tone="warning"
        />
        <StatCard
          label={t("requests.replied")}
          value={counts?.Replied ?? "-"}
          tone="success"
        />
        <StatCard label={t("requests.allTime")} value={counts?.All ?? "-"} />
      </StatCardRow>

      <div
        className="mb-3 flex flex-wrap gap-1 border-b border-border"
        role="tablist"
      >
        {TABS.map(tab => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={query.tab === tab.id}
            onClick={() => change({ tab: tab.id })}
            className={`-mb-px flex items-center gap-1.5 border-b-2 px-3 py-2 text-sm transition-colors ${
              query.tab === tab.id
                ? "border-primary font-medium text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            {t(tab.label)}
            <span className="rounded-full bg-muted px-1.5 text-xs">
              {counts?.[tab.id] ?? 0}
            </span>
          </button>
        ))}
      </div>

      <div className="mb-3 flex flex-wrap items-end gap-2">
        <Input
          aria-label={t("requests.searchRequests")}
          placeholder={t("requests.searchPlaceholder")}
          className="max-w-xs"
          value={query.search}
          onChange={event => change({ search: event.target.value })}
        />
        <Select
          className="w-44"
          value={query.form || "all"}
          onValueChange={value =>
            change({ form: value === "all" ? "" : value })
          }
          options={[
            { value: "all", label: t("requests.anyForm") },
            ...forms.map(f => ({ value: f, label: f })),
          ]}
        />
        <Select
          className="w-44"
          value={query.assignee || "all"}
          onValueChange={value =>
            change({ assignee: value === "all" ? "" : value })
          }
          options={[
            { value: "all", label: t("requests.anyone") },
            { value: "none", label: t("requests.unassigned") },
            ...AGENT_FILTER.map(a => ({ value: a, label: a })),
          ]}
        />
        <label className="space-y-0.5 text-xs text-muted-foreground">
          {t("requests.from")}
          <Input
            type="date"
            className="h-9 w-40"
            value={query.from}
            onChange={event => change({ from: event.target.value })}
          />
        </label>
        <label className="space-y-0.5 text-xs text-muted-foreground">
          {t("requests.to")}
          <Input
            type="date"
            className="h-9 w-40"
            value={query.to}
            onChange={event => change({ to: event.target.value })}
          />
        </label>
        <Select
          className="w-36"
          value={query.sort}
          onValueChange={value =>
            change({ sort: value as RequestQuery["sort"] })
          }
          options={[
            { value: "newest", label: t("requests.newest") },
            { value: "oldest", label: t("requests.oldest") },
          ]}
        />
        {isFiltered ? (
          <button
            type="button"
            className="text-sm text-primary hover:underline"
            onClick={() =>
              change({
                search: "",
                form: "",
                assignee: "",
                from: "",
                to: "",
              })
            }
          >
            {t("requests.clearFilters")}
          </button>
        ) : null}
      </div>

      {selected.length > 0 ? (
        <div className="mb-3 flex flex-wrap items-center gap-2 rounded-md border border-border bg-muted/50 px-3 py-2 text-sm">
          <span>{selected.length} selected</span>
          <div className="ml-auto flex gap-2">
            <GuardedButton
              size="sm"
              variant="outline"
              allowed={canManage}
              reason={t("requests.noRight")}
              onClick={() => void bulk("seen", t("requests.markedSeen"))}
            >
              {t("requests.markSeen")}
            </GuardedButton>
            <GuardedButton
              size="sm"
              variant="outline"
              allowed={canManage}
              reason={t("requests.noRight")}
              onClick={() => void bulk("assign", t("requests.assignedToYou"))}
            >
              {t("requests.assignToMe")}
            </GuardedButton>
            <GuardedButton
              size="sm"
              variant="outline"
              allowed={canManage}
              reason={t("requests.noRight")}
              onClick={() => void bulk("close", t("requests.closedToast"))}
            >
              {t("requests.close")}
            </GuardedButton>
          </div>
        </div>
      ) : null}

      {requests.isLoading ? <LoadingState /> : null}
      {requests.isError ? (
        <ErrorState onRetry={() => void requests.refetch()} />
      ) : null}
      {page && page.items.length === 0 ? (
        <EmptyState
          title={t("requests.noMatch")}
          description={t("requests.noMatchHint")}
        />
      ) : null}

      {page && page.items.length > 0 ? (
        <div className="space-y-3">
          <div className="overflow-x-auto rounded-lg border border-border bg-card">
            <table className="w-full min-w-[52rem] text-sm">
              <thead className="border-b border-border text-left text-xs text-muted-foreground">
                <tr>
                  <th className="w-10 px-3 py-2">
                    <Checkbox
                      aria-label={t("requests.selectAll")}
                      checked={allOnPage}
                      onCheckedChange={toggleAll}
                    />
                  </th>
                  <th className="px-3 py-2 font-medium">
                    {t("requests.colSender")}
                  </th>
                  <th className="px-3 py-2 font-medium">
                    {t("requests.colSubject")}
                  </th>
                  <th className="px-3 py-2 font-medium">
                    {t("requests.colForm")}
                  </th>
                  <th className="px-3 py-2 font-medium">
                    {t("requests.colStatus")}
                  </th>
                  <th className="px-3 py-2 font-medium">
                    {t("requests.colAssignee")}
                  </th>
                  <th className="px-3 py-2 font-medium">
                    {t("requests.colReceived")}
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {page.items.map((r: ContactRequest) => (
                  <tr
                    key={r.id}
                    className="cursor-pointer hover:bg-accent/40"
                    onClick={() => setOpenId(r.id)}
                  >
                    <td
                      className="px-3 py-2"
                      onClick={event => event.stopPropagation()}
                    >
                      <Checkbox
                        aria-label={`Select ${r.name}`}
                        checked={selected.includes(r.id)}
                        onCheckedChange={() => toggleOne(r.id)}
                      />
                    </td>
                    <td className="px-3 py-2">
                      <p className={r.seenAt ? "" : "font-semibold"}>
                        {r.name}
                      </p>
                      <p className="text-xs text-muted-foreground">{r.email}</p>
                    </td>
                    <td className="max-w-xs px-3 py-2">
                      <p
                        className={`truncate ${r.seenAt ? "" : "font-semibold"}`}
                      >
                        {r.subject}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {r.message}
                      </p>
                    </td>
                    <td className="px-3 py-2 text-muted-foreground">
                      {r.formName}
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex flex-wrap gap-1">
                        <Badge variant={STATUS_VARIANT[r.status]}>
                          {t(`requests.status${r.status}`)}
                        </Badge>
                        {r.seenAt ? null : (
                          <Badge variant="info">{t("requests.unseen")}</Badge>
                        )}
                      </div>
                    </td>
                    <td className="px-3 py-2 text-muted-foreground">
                      {r.assignee ?? "-"}
                    </td>
                    <td
                      className="px-3 py-2 text-muted-foreground"
                      title={new Date(r.receivedAt).toLocaleString()}
                    >
                      <RelativeTime date={r.receivedAt} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            pageNumber={page.pageNumber}
            pageSize={page.pageSize}
            totalRows={page.total}
            onPaginationChange={state => {
              setSelected([]);
              setQuery(current => ({
                ...current,
                pageSize: state.pageSize,
                pageNumber:
                  state.pageSize === current.pageSize ? state.pageNumber : 1,
              }));
            }}
          />
        </div>
      ) : null}

      <RequestDetailSheet
        request={open}
        me={user.name}
        canManage={canManage}
        onClose={() => setOpenId(null)}
        onSeen={id => actions.markSeen.mutateAsync(id)}
        onAssign={id =>
          run(() => actions.assign.mutateAsync(id), t("requests.assignedToYou"))
        }
        onReply={(id, text) =>
          run(
            () => actions.reply.mutateAsync({ id, text }),
            t("requests.replySent"))
        }
        onCloseRequest={id =>
          run(() => actions.close.mutateAsync(id), t("requests.closedToast"))
        }
      />
    </>
  );
}
