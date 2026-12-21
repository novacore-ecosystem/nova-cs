"use client";

import { useState } from "react";

import {
  useMailboxActions,
  useMailboxQuery,
  useMailCountsQuery,
  useMailThreadQuery,
  useMailThreadsQuery,
} from "@/features/support/api/support.queries";
import type { MailFolder } from "@/services/cs/cs.types";
import { useCan } from "@/shared/auth";
import { Permissions } from "@/shared/authorization/permissions";
import { errorMessage } from "@/shared/lib/error-message";
import { useToast } from "@/shared/toast";
import { useT } from "@/shared/i18n";

export function useMailboxPage() {
  const t = useT();
  const canManage = useCan()(Permissions.Mailbox.Manage);
  const toast = useToast();
  const info = useMailboxQuery();
  const counts = useMailCountsQuery().data;
  const actions = useMailboxActions();
  const [folder, setFolder] = useState<MailFolder>("Inbox");
  const [search, setSearch] = useState("");
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [pageNumber, setPageNumber] = useState(1);
  const [openId, setOpenId] = useState<string | null>(null);
  const [address, setAddress] = useState("");
  const [draft, setDraft] = useState("");
  const threads = useMailThreadsQuery({
    folder,
    search,
    unreadOnly,
    pageNumber,
    pageSize: PAGE_SIZE,
  });
  const thread = useMailThreadQuery(openId).data;
  const mailbox = info.data;
  const page = threads.data;
  const lastPage = page ? Math.max(1, Math.ceil(page.total / PAGE_SIZE)) : 1;

  const run = async (action: () => Promise<unknown>, done?: string) => {
    try {
      await action();
      if (done) toast.success(done);
    } catch (e) {
      toast.error(t("mail.error"), errorMessage(e));
    }
  };

  const open = (id: string, unread: boolean) => {
    setOpenId(id);
    setDraft("");
    if (unread) void actions.markRead.mutateAsync({ id, read: true });
  };

  const changeFolder = (next: MailFolder) => {
    setFolder(next);
    setPageNumber(1);
    setOpenId(null);
  };

  return {
    canManage,
    info,
    counts,
    actions,
    folder,
    search,
    setSearch,
    unreadOnly,
    setUnreadOnly,
    pageNumber,
    setPageNumber,
    openId,
    address,
    setAddress,
    draft,
    setDraft,
    thread,
    mailbox,
    page,
    lastPage,
    run,
    open,
    changeFolder,
  };
}

export const PAGE_SIZE = 20;
