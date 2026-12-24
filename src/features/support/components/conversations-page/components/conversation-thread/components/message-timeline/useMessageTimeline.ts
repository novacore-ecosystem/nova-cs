"use client";

import {
  flattenMessages,
  type ChatReactionType,
} from "@novacore-ecosystem/frontend-foundation/chat";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import type { ChatMessage as DemoMessage } from "@/services/cs/cs.types";
import {
  defaultChatGateway,
  getChatSelf,
  getChatStore,
  chatCall,
  setChatSelf,
  toChatMessage,
} from "@/shared/chat";

const NEAR_BOTTOM_PX = 120;

export function useMessageTimeline(
  conversationId: string,
  agent: string,
  demoMessages?: DemoMessage[]) {
  const agentRef = useRef(agent);
  agentRef.current = agent;
  const store = useMemo(
    () => getChatStore(() => defaultChatGateway(() => agentRef.current)),
    []);
  const timeline = store(s => s.timelines[conversationId]);
  const scroller = useRef<HTMLDivElement>(null);
  const heights = useRef(new Map<string, number>());
  const isAtBottom = useRef(true);
  const lastLatest = useRef(0);
  const previousHeight = useRef(0);
  const [unseen, setUnseen] = useState(0);
  const [error, setError] = useState(false);
  const [baseline, setBaseline] = useState<number | null>(null);
  const isReal = process.env.NEXT_PUBLIC_CHAT_API === "real";
  if (!isReal) setChatSelf(agent);

  const queryClient = useQueryClient();
  const pinsKey = ["chat-pins", conversationId];
  const pins = useQuery({
    queryKey: pinsKey,
    queryFn: () =>
      chatCall<{ pinnedMessageIds: string[] }>(`/conversations/${conversationId}`),
    enabled: isReal,
  });
  const pinnedIds = useMemo(
    () => new Set(pins.data?.pinnedMessageIds ?? []),
    [pins.data]);

  const blocks = timeline?.blocks ?? [];
  const latest = timeline?.latestSequence ?? 0;
  const lastBlock = blocks[blocks.length - 1];
  const firstBlockId = blocks[0]?.id;
  const pending = timeline?.pending ?? [];
  const hasOlder = timeline?.hasOlder ?? false;

  const scrollToEnd = useCallback((smooth: boolean) => {
    const el = scroller.current;
    if (!el) return;

    el.scrollTo({
      top: el.scrollHeight,
      behavior: smooth ? "smooth" : "auto",
    });
    setUnseen(0);
  }, []);

  // Demo data has no realtime events, so its messages are pushed in as they change
  useEffect(() => {
    if (!demoMessages || isReal) return;

    store.getState().receiveMany(
      conversationId,
      demoMessages.map((x, i) => toChatMessage(conversationId, x, i)));
  }, [conversationId, demoMessages, isReal, store]);

  // Open the conversation
  useEffect(() => {
    isAtBottom.current = true;
    lastLatest.current = 0;
    setUnseen(0);
    setError(false);
    setBaseline(null);
    store
      .getState()
      .open(conversationId)
      .catch(() => setError(true));
  }, [conversationId, store]);

  // Keep the position when older messages arrive on top, follow new ones at the bottom
  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el) return;

    const grew = el.scrollHeight - previousHeight.current;
    const isFirstLoad = lastLatest.current === 0;
    const hasNew = latest > lastLatest.current;

    if (isFirstLoad && latest > 0) {
      setBaseline(latest);
      scrollToEnd(false);
    } else if (hasNew && isAtBottom.current) {
      scrollToEnd(true);
    } else if (hasNew) {
      setUnseen(x => x + (latest - lastLatest.current));
    } else if (grew > 0 && el.scrollTop < NEAR_BOTTOM_PX) {
      el.scrollTop += grew;
    }

    previousHeight.current = el.scrollHeight;
    lastLatest.current = Math.max(lastLatest.current, latest);
  }, [latest, firstBlockId, lastBlock?.messages.length, scrollToEnd]);

  // Grow the list when a pending draft appears
  useLayoutEffect(() => {
    if (pending.length > 0 && isAtBottom.current) scrollToEnd(true);
  }, [pending.length, scrollToEnd]);

  const onScroll = useCallback(() => {
    const el = scroller.current;
    if (!el) return;

    const distance = el.scrollHeight - el.scrollTop - el.clientHeight;
    isAtBottom.current = distance < NEAR_BOTTOM_PX;
    if (isAtBottom.current) setUnseen(0);
  }, []);

  const loadOlder = useCallback(() => {
    const el = scroller.current;
    if (el) previousHeight.current = el.scrollHeight;

    return store.getState().loadOlder(conversationId);
  }, [conversationId, store]);

  const measure = useCallback((blockId: string, height: number) => {
    heights.current.set(blockId, height);
  }, []);

  const heightOf = useCallback(
    (blockId: string) => heights.current.get(blockId),
    []);

  const onReact = useCallback(
    (messageId: string, type: ChatReactionType | null) =>
      store.getState().react(conversationId, messageId, type),
    [conversationId, store]);

  const onRecall = useCallback(
    (messageId: string) => store.getState().recall(conversationId, messageId),
    [conversationId, store]);

  const onTogglePin = useCallback(
    async (messageId: string, pinned: boolean) => {
      await chatCall(`/conversations/${conversationId}/pins/${messageId}`, {
        method: pinned ? "DELETE" : "PUT",
      });
      await queryClient.invalidateQueries({
        queryKey: ["chat-pins", conversationId],
      });
    },
    [conversationId, queryClient]);

  const onResend = useCallback(
    (clientMessageId: string) =>
      store.getState().resend(conversationId, clientMessageId),
    [conversationId, store]);

  const onSend = useCallback(
    (content: string) => store.getState().send(conversationId, content),
    [conversationId, store]);

  return {
    blocks,
    pending,
    hasOlder,
    isEmpty: !!timeline && flattenMessages(timeline).length === 0,
    isLoading: !timeline,
    error,
    unseen,
    baselineSequence: baseline ?? Number.MAX_SAFE_INTEGER,
    selfId: isReal ? getChatSelf() : agent,
    scroller,
    onScroll,
    loadOlder,
    measure,
    heightOf,
    scrollToEnd: () => scrollToEnd(true),
    onReact,
    pinnedIds,
    onTogglePin: isReal ? onTogglePin : undefined,
    onRecall,
    onResend,
    onSend,
  };
}
