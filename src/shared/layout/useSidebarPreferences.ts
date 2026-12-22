"use client";

import { usePersistentState } from "@novacore-ecosystem/frontend-next-shadcn";

/** Persisted sidebar state: collapsed rail and which groups are open */
export function useSidebarPreferences() {
  const [collapsed, setCollapsed] = usePersistentState<boolean>(
    "nova-cs.sidebar.collapsed",
    false,
  );
  const [openGroupIds, setOpenGroupIds] = usePersistentState<
    Record<string, boolean>
  >("nova-cs.sidebar.groups", {});
  return {
    collapsed,
    setCollapsed,
    openGroupIds,
    setGroupOpen: (groupId: string, open: boolean) =>
      setOpenGroupIds(previous => ({ ...previous, [groupId]: open })),
  };
}
