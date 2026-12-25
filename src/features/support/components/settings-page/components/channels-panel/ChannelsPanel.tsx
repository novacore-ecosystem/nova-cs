"use client";

import {
  Button,
  ErrorState,
  LoadingState,
  StatusBadge,
} from "@novacore-ecosystem/frontend-next-shadcn";
import { Plus } from "lucide-react";

import { useT } from "@/shared/i18n";
import { TOKEN_TONE, tokenStatus } from "./channel.utils";
import { ChannelCreateDialog } from "./components/channel-create-dialog";
import { ChannelDetail } from "./components/channel-detail";
import { useChannelsPanel } from "./useChannelsPanel";

export function ChannelsPanel() {
  const t = useT();
  const {
    accounts,
    selected,
    isLoading,
    isError,
    onRetry,
    onSelect,
    isCreateOpen,
    onOpenCreate,
    onCloseCreate,
    now,
  } = useChannelsPanel();

  if (isLoading) return <LoadingState />;
  if (isError) return <ErrorState onRetry={onRetry} />;

  return (
    <div className="grid gap-4 lg:grid-cols-[18rem_1fr]">
      <div className="space-y-2">
        <Button size="sm" onClick={onOpenCreate}>
          <Plus className="mr-1 h-4 w-4" />
          {t("channels.add")}
        </Button>
        {accounts.length === 0 ? (
          <p className="text-sm text-muted-foreground">{t("channels.empty")}</p>
        ) : null}
        {accounts.map(account => {
          const status = tokenStatus(account, now);
          return (
            <button
              key={account.id}
              type="button"
              onClick={() => onSelect(account.id)}
              className={`w-full rounded-lg border p-3 text-left text-sm hover:bg-accent/40 ${selected?.id === account.id ? "border-primary bg-accent/40" : "border-border"}`}
            >
              <p className="font-medium">{account.name}</p>
              <p className="text-xs text-muted-foreground">
                {account.channel} · {account.externalId}
              </p>
              <div className="mt-2 flex gap-1.5">
                <StatusBadge
                  label={t(`channels.status.${status}`)}
                  tone={TOKEN_TONE[status]}
                />
                {account.isActive ? null : (
                  <StatusBadge label={t("channels.inactive")} />
                )}
              </div>
            </button>
          );
        })}
      </div>

      {selected ? (
        <ChannelDetail key={selected.id} account={selected} />
      ) : (
        <p className="text-sm text-muted-foreground">{t("channels.pick")}</p>
      )}

      <ChannelCreateDialog open={isCreateOpen} onClose={onCloseCreate} />
    </div>
  );
}
