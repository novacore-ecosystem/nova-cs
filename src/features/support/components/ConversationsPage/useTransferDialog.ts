"use client";

import { useEffect, useState } from "react";

import type { TransferDialogProps } from "./TransferDialog";

export function useTransferDialog({
  open,
  onClose,
  onTransfer,
}: TransferDialogProps) {
  const [to, setTo] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;

    setTo("");
    setMessage("");
  }, [open]);

  const submit = async () => {
    setBusy(true);
    try {
      await onTransfer(to, message);
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return {
    to,
    setTo,
    message,
    setMessage,
    busy,
    submit,
  };
}
