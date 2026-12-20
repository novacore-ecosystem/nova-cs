"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import type { SupportSettings } from "@/services/cs/cs.types";
import { getServices } from "@/services/registry";
import { keys } from "@/shared/lib/query/keys";

const services = () => getServices();

function useInvalidate(...targets: (readonly string[])[]) {
  const client = useQueryClient();
  return () => {
    for (const queryKey of targets) void client.invalidateQueries({ queryKey });
  };
}

export function useOverviewQuery(agent: string) {
  return useQuery({
    queryKey: [...keys.overview, agent],
    queryFn: () => services().admin.getOverview(agent),
    refetchInterval: 15_000,
  });
}

export function useConversationsQuery() {
  return useQuery({
    queryKey: keys.conversations,
    queryFn: () => services().conversations.list(),
    refetchInterval: 8_000,
  });
}

export function useConversationActions(agent: string) {
  const invalidate = useInvalidate(keys.conversations, keys.overview);
  const accept = useMutation({
    mutationFn: (id: string) => services().conversations.accept(id, agent),
    onSuccess: invalidate,
  });
  const transfer = useMutation({
    mutationFn: (v: { id: string; to: string }) =>
      services().conversations.transfer(v.id, v.to),
    onSuccess: invalidate,
  });
  const reply = useMutation({
    mutationFn: (v: { id: string; text: string }) =>
      services().conversations.reply(v.id, agent, v.text),
    onSuccess: invalidate,
  });
  const close = useMutation({
    mutationFn: (id: string) => services().conversations.close(id),
    onSuccess: invalidate,
  });
  return { accept, transfer, reply, close };
}

export function useRequestsQuery() {
  return useQuery({
    queryKey: keys.requests,
    queryFn: () => services().requests.list(),
  });
}

export function useRequestActions(agent: string) {
  const invalidate = useInvalidate(keys.requests, keys.overview);
  const assign = useMutation({
    mutationFn: (id: string) => services().requests.assign(id, agent),
    onSuccess: invalidate,
  });
  const markSeen = useMutation({
    mutationFn: (id: string) => services().requests.markSeen(id, agent),
    onSuccess: invalidate,
  });
  const reply = useMutation({
    mutationFn: (v: { id: string; text: string }) =>
      services().requests.reply(v.id, v.text),
    onSuccess: invalidate,
  });
  const close = useMutation({
    mutationFn: (id: string) => services().requests.close(id),
    onSuccess: invalidate,
  });
  return { assign, markSeen, reply, close };
}

export function useMailboxQuery() {
  return useQuery({
    queryKey: keys.mailbox,
    queryFn: () => services().admin.getMailbox(),
  });
}

export function useMailboxActions() {
  const invalidate = useInvalidate(keys.mailbox, keys.overview);
  const connect = useMutation({
    mutationFn: (address: string) => services().admin.connectMailbox(address),
    onSuccess: invalidate,
  });
  const disconnect = useMutation({
    mutationFn: () => services().admin.disconnectMailbox(),
    onSuccess: invalidate,
  });
  return { connect, disconnect };
}

export function useSettingsQuery() {
  return useQuery({
    queryKey: keys.settings,
    queryFn: () => services().admin.getSettings(),
  });
}

export function useSaveSettingsMutation() {
  const invalidate = useInvalidate(keys.settings);
  return useMutation({
    mutationFn: (settings: SupportSettings) =>
      services().admin.saveSettings(settings),
    onSuccess: invalidate,
  });
}

export function useAnalyticsQuery() {
  return useQuery({
    queryKey: keys.analytics,
    queryFn: () => services().admin.getAnalytics(),
  });
}
