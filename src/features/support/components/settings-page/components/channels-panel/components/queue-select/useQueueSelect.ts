"use client";

import { useSupportQueuesQuery } from "@/features/support/api/support.queries";
import { useT } from "@/shared/i18n";

const DEFAULT_VALUE = "default";

export function useQueueSelect(value: string | null) {
  const t = useT();
  const query = useSupportQueuesQuery();

  const queueOptions = (query.data ?? [])
    .filter(queue => queue.isActive)
    .map(queue => ({ value: queue.id, label: queue.name }));
  const options = [
    { value: DEFAULT_VALUE, label: t("channels.defaultQueue") },
    ...queueOptions,
  ];

  return {
    options,
    selected: value ?? DEFAULT_VALUE,
    toQueueId: (selected: string) =>
      selected === DEFAULT_VALUE ? null : selected,
  };
}
