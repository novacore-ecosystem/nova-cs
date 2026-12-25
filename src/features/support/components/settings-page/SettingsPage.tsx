"use client";

import { useEffect, useState } from "react";
import {
  Button,
  ContentPanel,
  ErrorState,
  Input,
  LoadingState,
  PageHeader,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
} from "@novacore-ecosystem/frontend-next-shadcn";

import {
  useSaveSettingsMutation,
  useSettingsQuery,
} from "@/features/support/api/support.queries";
import type {
  DaySchedule,
  RoutingMode,
  SupportSettings,
} from "@/services/cs/cs.types";
import { errorMessage } from "@/shared/lib/error-message";
import { useToast } from "@/shared/toast";
import { useT } from "@/shared/i18n";
import { ChannelsPanel } from "./components/channels-panel";

const ROUTING: { value: RoutingMode; label: string }[] = [
  { value: "RoundRobin", label: "analytics.routeRoundRobin" },
  { value: "LeastBusy", label: "analytics.routeLeastBusy" },
  { value: "Manual", label: "analytics.routeManual" },
];

const SNIPPET =
  '<script src="https://cdn.novacore.example/chat.js" data-key="YOUR_KEY" async></script>';

export function SettingsPage() {
  const t = useT();
  const toast = useToast();
  const query = useSettingsQuery();
  const save = useSaveSettingsMutation();
  const [draft, setDraft] = useState<SupportSettings | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (query.data) setDraft(query.data);
  }, [query.data]);

  const submit = async () => {
    if (!draft) return;

    setError("");
    try {
      await save.mutateAsync(draft);
      toast.success(t("analytics.saved"));
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  const patchDay = (index: number, patch: Partial<DaySchedule>) => {
    if (!draft) return;

    const hours = draft.hours.map((d, i) =>
      i === index ? { ...d, ...patch } : d,
    );
    setDraft({ ...draft, hours });
  };

  const patchWidget = (patch: Partial<SupportSettings["widget"]>) => {
    if (!draft) return;

    setDraft({ ...draft, widget: { ...draft.widget, ...patch } });
  };

  return (
    <>
      <PageHeader
        title={t("analytics.settingsTitle")}
        description={t("analytics.settingsDescription")}
      />
      <Tabs defaultValue="general" className="space-y-4">
        <TabsList>
          <TabsTrigger value="general">{t("channels.tabGeneral")}</TabsTrigger>
          <TabsTrigger value="channels">
            {t("channels.tabChannels")}
          </TabsTrigger>
        </TabsList>
        <TabsContent value="channels">
          <ChannelsPanel />
        </TabsContent>
        <TabsContent value="general">
          {query.isLoading ? <LoadingState /> : null}
          {query.isError ? (
            <ErrorState onRetry={() => void query.refetch()} />
          ) : null}
          {draft ? (
            <div className="max-w-2xl space-y-4 text-sm">
              <ContentPanel className="space-y-2">
                <h2 className="font-semibold">{t("analytics.routing")}</h2>
                {ROUTING.map(r => (
                  <label key={r.value} className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="routing"
                      checked={draft.routing === r.value}
                      onChange={() => setDraft({ ...draft, routing: r.value })}
                    />
                    {r.label}
                  </label>
                ))}
              </ContentPanel>

              <ContentPanel className="space-y-2">
                <h2 className="font-semibold">{t("analytics.openingHours")}</h2>
                {draft.hours.map((h, i) => (
                  <div key={h.day} className="flex items-center gap-2">
                    <span className="w-10">{h.day}</span>
                    <Switch
                      aria-label={t("analytics.openLabel", { day: h.day })}
                      checked={h.open}
                      onCheckedChange={open => patchDay(i, { open })}
                    />
                    <Input
                      aria-label={t("analytics.fromLabel", { day: h.day })}
                      className="h-8 w-24"
                      disabled={!h.open}
                      value={h.from}
                      onChange={e => patchDay(i, { from: e.target.value })}
                    />
                    <Input
                      aria-label={`${h.day} to`}
                      className="h-8 w-24"
                      disabled={!h.open}
                      value={h.to}
                      onChange={e => patchDay(i, { to: e.target.value })}
                    />
                  </div>
                ))}
                <label className="block space-y-1">
                  <span className="font-medium">
                    {t("analytics.closedMessage")}
                  </span>
                  <Textarea
                    rows={2}
                    value={draft.offlineMessage}
                    onChange={e =>
                      setDraft({ ...draft, offlineMessage: e.target.value })
                    }
                  />
                </label>
              </ContentPanel>

              <ContentPanel className="space-y-2">
                <h2 className="font-semibold">{t("analytics.widget")}</h2>
                <label className="block space-y-1">
                  <span className="font-medium">{t("analytics.greeting")}</span>
                  <Input
                    value={draft.widget.greeting}
                    onChange={e => patchWidget({ greeting: e.target.value })}
                  />
                </label>
                <label className="block space-y-1">
                  <span className="font-medium">{t("analytics.color")}</span>
                  <Input
                    className="w-32"
                    value={draft.widget.color}
                    onChange={e => patchWidget({ color: e.target.value })}
                  />
                </label>
                <p className="text-xs text-muted-foreground">
                  {t("analytics.origins")}
                </p>
                <code className="block break-all rounded-md bg-muted p-2 text-xs">
                  {SNIPPET}
                </code>
              </ContentPanel>

              {error ? <p className="text-destructive">{error}</p> : null}
              <Button onClick={submit} disabled={save.isPending}>
                {save.isPending ? t("analytics.saving") : t("analytics.save")}
              </Button>
            </div>
          ) : null}
        </TabsContent>
      </Tabs>
    </>
  );
}
