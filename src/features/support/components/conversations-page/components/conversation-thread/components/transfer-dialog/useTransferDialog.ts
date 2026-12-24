"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

import { searchStaff } from "@/services/cs/real/real-staff.service";

import type { TransferDialogProps } from "./TransferDialog";

export function useTransferDialog({
  open,
  candidates,
  onClose,
  onTransfer,
}: TransferDialogProps) {
  const isReal = process.env.NEXT_PUBLIC_CHAT_API === "real";
  const [keyword, setKeyword] = useState("");
  const [to, setTo] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;

    setTo("");
    setMessage("");
    setKeyword("");
  }, [open]);

  // Real colleagues are searched by name, the demo team is a fixed list
  const staff = useQuery({
    queryKey: ["staff-search", keyword.trim()],
    queryFn: () => searchStaff(keyword),
    enabled: isReal && open && keyword.trim().length >= 2,
  });
  const options = isReal
    ? (staff.data ?? []).map(x => ({ value: x.id, label: x.displayName }))
    : candidates.map(name => ({ value: name, label: name }));

  const submit = async () => {
    setBusy(true);
    try {
      const toName = options.find(o => o.value === to)?.label ?? to;
      await onTransfer(to, message, toName);
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return {
    isReal,
    keyword,
    setKeyword,
    options,
    to,
    setTo,
    message,
    setMessage,
    busy,
    submit,
  };
}
