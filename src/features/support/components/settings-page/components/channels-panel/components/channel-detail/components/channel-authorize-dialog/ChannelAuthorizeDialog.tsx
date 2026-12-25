"use client";

import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@novacore-ecosystem/frontend-next-shadcn";
import { Check } from "lucide-react";

import type { ChannelAccount } from "@/services/cs/cs.types";
import { useT } from "@/shared/i18n";
import { useChannelAuthorizeDialog } from "./useChannelAuthorizeDialog";

export interface ChannelAuthorizeDialogProps {
  account: ChannelAccount;
  open: boolean;
  onClose: () => void;
}

const PERMISSIONS = ["read", "send", "profile"] as const;

export function ChannelAuthorizeDialog({
  account,
  open,
  onClose,
}: ChannelAuthorizeDialogProps) {
  const t = useT();
  const { isAuthorizing, error, onAllow } = useChannelAuthorizeDialog(
    account,
    onClose,
  );

  return (
    <Dialog open={open} onOpenChange={next => !next && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {t("channels.authorize.title", { name: account.name })}
          </DialogTitle>
          <DialogDescription>
            {t("channels.authorize.description")}
          </DialogDescription>
        </DialogHeader>
        <ul className="space-y-2 text-sm">
          {PERMISSIONS.map(p => (
            <li key={p} className="flex items-start gap-2">
              <Check className="mt-0.5 size-4 shrink-0 text-success" />
              <span>{t(`channels.authorize.permissions.${p}`)}</span>
            </li>
          ))}
        </ul>
        {error ? <p className="text-sm text-destructive">{error}</p> : null}
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            {t("channels.authorize.cancel")}
          </Button>
          <Button disabled={isAuthorizing} onClick={() => void onAllow()}>
            {t("channels.authorize.allow")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
