"use client";

import { useEffect, useState } from "react";
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Select,
  Textarea,
} from "@novacore-ecosystem/frontend-next-shadcn";

import { useT } from "@/shared/i18n";

interface TransferDialogProps {
  open: boolean;
  visitor: string;
  /** Teammates that can take over, without the current owner */
  candidates: string[];
  onClose: () => void;
  onTransfer: (to: string, message: string) => Promise<unknown>;
}

/** Hands a conversation to a teammate, with an optional message for them */
export function TransferDialog({
  open,
  visitor,
  candidates,
  onClose,
  onTransfer,
}: TransferDialogProps) {
  const t = useT();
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

  return (
    <Dialog open={open} onOpenChange={next => !next && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("chat.transferTitle")}</DialogTitle>
          <DialogDescription>
            {visitor} · {t("chat.transferDescription")}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-sm font-medium" htmlFor="transfer-agent">
              {t("chat.transferAgent")}
            </label>
            {candidates.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                {t("chat.noTeammates")}
              </p>
            ) : (
              <Select
                id="transfer-agent"
                placeholder={t("chat.transferPick")}
                value={to}
                onValueChange={setTo}
                options={candidates.map(name => ({ value: name, label: name }))}
              />
            )}
          </div>
          <div className="space-y-1.5">
            <label className="text-sm font-medium" htmlFor="transfer-message">
              {t("chat.transferMessage")}
            </label>
            <Textarea
              id="transfer-message"
              rows={3}
              value={message}
              onChange={event => setMessage(event.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              {t("chat.transferMessageHint")}
            </p>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            {t("common.cancel")}
          </Button>
          <Button onClick={() => void submit()} disabled={!to || busy}>
            {t("chat.transferConfirm")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
