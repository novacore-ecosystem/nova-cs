"use client";

import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Select,
  Textarea,
} from "@novacore-ecosystem/frontend-next-shadcn";

import { useT } from "@/shared/i18n";
import { useTransferDialog } from "./useTransferDialog";

export interface TransferDialogProps {
  open: boolean;
  visitor: string;
  /** Teammates that can take over, without the current owner */
  candidates: string[];
  onClose: () => void;
  onTransfer: (
    to: string,
    message: string,
    toName: string,
  ) => Promise<unknown>;
}

export function TransferDialog(props: TransferDialogProps) {
  const t = useT();
  const { open, visitor, onClose } = props;
  const {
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
  } = useTransferDialog(props);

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
            {isReal ? (
              <Input
                value={keyword}
                placeholder={t("chat.transferSearch")}
                onChange={event => setKeyword(event.target.value)}
              />
            ) : null}
            {!isReal && options.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                {t("chat.noTeammates")}
              </p>
            ) : (
              <Select
                id="transfer-agent"
                placeholder={t("chat.transferPick")}
                value={to}
                onValueChange={setTo}
                options={options}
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
