"use client";

import { useState } from "react";

import { useChannelAccountsQuery } from "@/features/support/api/support.queries";

export function useChannelsPanel() {
  const query = useChannelAccountsQuery();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isCreateOpen, setCreateOpen] = useState(false);

  const accounts = query.data ?? [];
  const selected = accounts.find(a => a.id === selectedId) ?? null;

  return {
    accounts,
    selected,
    isLoading: query.isLoading,
    isError: query.isError,
    onRetry: () => void query.refetch(),
    onSelect: setSelectedId,
    isCreateOpen,
    onOpenCreate: () => setCreateOpen(true),
    onCloseCreate: () => setCreateOpen(false),
    now: Date.now(),
  };
}
