"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import type {
  AnalyticsQuery,
  ChannelAccount,
  ChannelAccountCreate,
  ChannelAccountUpdate,
  ConversationTab,
  MailFolder,
  MailQuery,
  RequestBulkAction,
  RequestQuery,
  SupportSettings,
} from "@/services/cs/cs.types";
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

// Conversations

export function useConversationsQuery(tab: ConversationTab, agent: string) {
  return useQuery({
    queryKey: [...keys.conversations, "list", tab, agent],
    queryFn: () => services().conversations.list(tab, agent),
    refetchInterval: 8_000,
    placeholderData: keepPreviousData,
  });
}

export function useConversationCountsQuery(agent: string) {
  return useQuery({
    queryKey: [...keys.conversations, "counts", agent],
    queryFn: () => services().conversations.counts(agent),
    refetchInterval: 8_000,
  });
}

export function useConversationActions(agent: string) {
  const invalidate = useInvalidate(keys.conversations, keys.overview);
  const conversations = () => services().conversations;
  const accept = useMutation({
    mutationFn: (id: string) => conversations().accept(id, agent),
    onSuccess: invalidate,
  });
  const transfer = useMutation({
    mutationFn: (v: { id: string; to: string; message?: string }) =>
      conversations().transfer(v.id, {
        to: v.to,
        from: agent,
        message: v.message,
      }),
    onSuccess: invalidate,
  });
  const reply = useMutation({
    mutationFn: (v: { id: string; text: string }) =>
      conversations().reply(v.id, agent, v.text),
    onSuccess: invalidate,
  });
  const close = useMutation({
    mutationFn: (id: string) => conversations().close(id),
    onSuccess: invalidate,
  });
  const markRead = useMutation({
    mutationFn: (id: string) => conversations().markRead(id),
    onSuccess: invalidate,
  });
  const setTags = useMutation({
    mutationFn: (v: { id: string; tags: string[] }) =>
      conversations().setTags(v.id, v.tags),
    onSuccess: invalidate,
  });
  const addNote = useMutation({
    mutationFn: (v: { id: string; text: string }) =>
      conversations().addNote(v.id, agent, v.text),
    onSuccess: invalidate,
  });
  const simulateVisitor = useMutation({
    mutationFn: async (id: string) => {
      await conversations().simulateVisitorReply?.(id);
    },
    onSuccess: invalidate,
  });
  const toggleFlag = useMutation({
    mutationFn: (id: string) => conversations().toggleFlag(id),
    onSuccess: invalidate,
  });
  return {
    accept,
    transfer,
    reply,
    close,
    markRead,
    setTags,
    addNote,
    toggleFlag,
    simulateVisitor,
  };
}

// Contact requests

export function useRequestsQuery(query: RequestQuery) {
  return useQuery({
    queryKey: [...keys.requests, "page", query],
    queryFn: () => services().requests.search(query),
    placeholderData: keepPreviousData,
  });
}

export function useRequestCountsQuery() {
  return useQuery({
    queryKey: [...keys.requests, "counts"],
    queryFn: () => services().requests.counts(),
  });
}

export function useRequestFormsQuery() {
  return useQuery({
    queryKey: [...keys.requests, "forms"],
    queryFn: () => services().requests.forms(),
    staleTime: 5 * 60_000,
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
  const bulk = useMutation({
    mutationFn: (v: { ids: string[]; action: RequestBulkAction }) =>
      services().requests.bulk(v.ids, v.action, agent),
    onSuccess: invalidate,
  });
  return { assign, markSeen, reply, close, bulk };
}

// Mail

export function useMailboxQuery() {
  return useQuery({
    queryKey: [...keys.mailbox, "info"],
    queryFn: () => services().mail.getMailbox(),
  });
}

export function useMailCountsQuery() {
  return useQuery({
    queryKey: [...keys.mailbox, "counts"],
    queryFn: () => services().mail.counts(),
  });
}

export function useMailThreadsQuery(query: MailQuery) {
  return useQuery({
    queryKey: [...keys.mailbox, "page", query],
    queryFn: () => services().mail.search(query),
    placeholderData: keepPreviousData,
  });
}

export function useMailThreadQuery(id: string | null) {
  return useQuery({
    queryKey: [...keys.mailbox, "thread", id],
    queryFn: () => services().mail.get(id ?? ""),
    enabled: id !== null,
  });
}

export function useMailboxActions() {
  const invalidate = useInvalidate(keys.mailbox, keys.overview);
  const mail = () => services().mail;
  const connect = useMutation({
    mutationFn: (address: string) => mail().connect(address),
    onSuccess: invalidate,
  });
  const disconnect = useMutation({
    mutationFn: () => mail().disconnect(),
    onSuccess: invalidate,
  });
  const markRead = useMutation({
    mutationFn: (v: { id: string; read: boolean }) =>
      mail().markRead(v.id, v.read),
    onSuccess: invalidate,
  });
  const move = useMutation({
    mutationFn: (v: { id: string; folder: MailFolder }) =>
      mail().move(v.id, v.folder),
    onSuccess: invalidate,
  });
  const toggleStar = useMutation({
    mutationFn: (id: string) => mail().toggleStar(id),
    onSuccess: invalidate,
  });
  const reply = useMutation({
    mutationFn: (v: { id: string; text: string }) => mail().reply(v.id, v.text),
    onSuccess: invalidate,
  });
  return { connect, disconnect, markRead, move, toggleStar, reply };
}

// Settings and analytics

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

export function useAnalyticsQuery(query: AnalyticsQuery) {
  return useQuery({
    queryKey: [...keys.analytics, query],
    queryFn: () => services().admin.getAnalytics(query),
    placeholderData: keepPreviousData,
  });
}

// Channel accounts

export function useChannelAccountsQuery() {
  return useQuery({
    queryKey: keys.channels,
    queryFn: () => services().channels.list(),
  });
}

export function useSupportQueuesQuery() {
  return useQuery({
    queryKey: [...keys.channels, "queues"],
    queryFn: () => services().channels.queues(),
  });
}

export function useCreateChannelAccountMutation() {
  const invalidate = useInvalidate(keys.channels);
  return useMutation({
    mutationFn: (input: ChannelAccountCreate) =>
      services().channels.create(input),
    onSuccess: invalidate,
  });
}

export function useUpdateChannelAccountMutation() {
  const invalidate = useInvalidate(keys.channels);
  return useMutation({
    mutationFn: (args: {
      account: ChannelAccount;
      input: ChannelAccountUpdate;
    }) => services().channels.update(args.account, args.input),
    onSuccess: invalidate,
  });
}

export function useAuthorizeChannelAccountMutation() {
  const invalidate = useInvalidate(keys.channels);
  return useMutation({
    mutationFn: (account: ChannelAccount) =>
      services().channels.authorize(account),
    onSuccess: invalidate,
  });
}
