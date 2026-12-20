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

const ROUTING: { value: RoutingMode; label: string }[] = [
  { value: "RoundRobin", label: "Take turns" },
  { value: "LeastBusy", label: "Least busy agent" },
  { value: "Manual", label: "Agents pick from the queue" },
];

const SNIPPET =
  '<script src="https://cdn.novacore.example/chat.js" data-key="YOUR_KEY" async></script>';

export function SettingsPage() {
  const toast = useToast();
  const query = useSettingsQuery();
  const save = useSaveSettingsMutation();
  const [draft, setDraft] = useState<SupportSettings | null>(null);
  const [error, setError] = useState("");

  useEffect(
    () => {
      if (query.data) setDraft(query.data);
    },
    [query.data]);

  const submit = async () => {
    if (!draft) return;

    setError("");
    try {
      await save.mutateAsync(draft);
      toast.success("Settings saved");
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
        title="Settings"
        description="Routing, opening hours and how the chat widget looks."
      />
      {query.isLoading ? <LoadingState /> : null}
      {query.isError ? (
        <ErrorState onRetry={() => void query.refetch()} />
      ) : null}
      {draft ? (
        <div className="max-w-2xl space-y-4 text-sm">
          <ContentPanel className="space-y-2">
            <h2 className="font-semibold">Routing</h2>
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
            <h2 className="font-semibold">Opening hours</h2>
            {draft.hours.map((h, i) => (
              <div key={h.day} className="flex items-center gap-2">
                <span className="w-10">{h.day}</span>
                <Switch
                  aria-label={`${h.day} open`}
                  checked={h.open}
                  onCheckedChange={open => patchDay(i, { open })}
                />
                <Input
                  aria-label={`${h.day} from`}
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
              <span className="font-medium">Message when closed</span>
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
            <h2 className="font-semibold">Chat widget</h2>
            <label className="block space-y-1">
              <span className="font-medium">Greeting</span>
              <Input
                value={draft.widget.greeting}
                onChange={e => patchWidget({ greeting: e.target.value })}
              />
            </label>
            <label className="block space-y-1">
              <span className="font-medium">Color</span>
              <Input
                className="w-32"
                value={draft.widget.color}
                onChange={e => patchWidget({ color: e.target.value })}
              />
            </label>
            <p className="text-xs text-muted-foreground">
              Allowed websites are managed in Nova Account under Developer.
            </p>
            <code className="block break-all rounded-md bg-muted p-2 text-xs">
              {SNIPPET}
            </code>
          </ContentPanel>

          {error ? <p className="text-destructive">{error}</p> : null}
          <Button onClick={submit} disabled={save.isPending}>
            {save.isPending ? "Saving..." : "Save"}
          </Button>
        </div>
      ) : null}
    </>
  );
}
