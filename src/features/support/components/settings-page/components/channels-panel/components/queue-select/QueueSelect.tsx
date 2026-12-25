"use client";

import { Select } from "@novacore-ecosystem/frontend-next-shadcn";

import { useT } from "@/shared/i18n";
import { useQueueSelect } from "./useQueueSelect";

export interface QueueSelectProps {
  value: string | null;
  onChange: (queueId: string | null) => void;
}

export function QueueSelect({ value, onChange }: QueueSelectProps) {
  const t = useT();
  const { options, selected, toQueueId } = useQueueSelect(value);

  return (
    <div className="space-y-1">
      <span className="font-medium">{t("channels.fields.queue")}</span>
      <Select
        value={selected}
        onValueChange={next => onChange(toQueueId(next))}
        options={options}
      />
      <p className="text-xs text-muted-foreground">{t("channels.queueHint")}</p>
    </div>
  );
}
