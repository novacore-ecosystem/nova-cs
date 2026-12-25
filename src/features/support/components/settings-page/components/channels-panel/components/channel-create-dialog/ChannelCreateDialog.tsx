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
} from "@novacore-ecosystem/frontend-next-shadcn";

import type { ChannelKind } from "@/services/cs/cs.types";
import { useT } from "@/shared/i18n";
import { CHANNEL_KINDS, hasRefreshToken, kindKey } from "../../channel.utils";
import { QueueSelect } from "../queue-select";
import { useChannelCreateDialog } from "./useChannelCreateDialog";

export interface ChannelCreateDialogProps {
  open: boolean;
  onClose: () => void;
}

export function ChannelCreateDialog({
  open,
  onClose,
}: ChannelCreateDialogProps) {
  const t = useT();
  const { form, onChange, isComplete, isSaving, error, onSubmit } =
    useChannelCreateDialog(onClose);

  return (
    <Dialog open={open} onOpenChange={next => !next && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t(kindKey(form.channel, "createTitle"))}</DialogTitle>
          <DialogDescription>
            {t(kindKey(form.channel, "createDescription"))}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 text-sm">
          <div className="space-y-1">
            <span className="font-medium">{t("channels.fields.channel")}</span>
            <Select
              value={form.channel}
              onValueChange={channel =>
                onChange({ channel: channel as ChannelKind })
              }
              options={CHANNEL_KINDS.map(kind => ({
                value: kind,
                label: t(`channels.kinds.${kind}`),
              }))}
            />
          </div>
          <label className="block space-y-1">
            <span className="font-medium">
              {t(kindKey(form.channel, "fields.externalId"))}
            </span>
            <Input
              value={form.externalId}
              onChange={e => onChange({ externalId: e.target.value })}
            />
          </label>
          <label className="block space-y-1">
            <span className="font-medium">{t("channels.fields.name")}</span>
            <Input
              value={form.name}
              onChange={e => onChange({ name: e.target.value })}
            />
          </label>
          <label className="block space-y-1">
            <span className="font-medium">
              {t(kindKey(form.channel, "fields.appId"))}
            </span>
            <Input
              value={form.appId}
              onChange={e => onChange({ appId: e.target.value })}
            />
          </label>
          <label className="block space-y-1">
            <span className="font-medium">
              {t(kindKey(form.channel, "fields.secretKey"))}
            </span>
            <Input
              type="password"
              autoComplete="off"
              value={form.secretKey}
              onChange={e => onChange({ secretKey: e.target.value })}
            />
          </label>
          <label className="block space-y-1">
            <span className="font-medium">
              {t(kindKey(form.channel, "fields.accessToken"))}
            </span>
            <Input
              type="password"
              autoComplete="off"
              value={form.accessToken}
              onChange={e => onChange({ accessToken: e.target.value })}
            />
          </label>
          {hasRefreshToken(form.channel) ? (
            <label className="block space-y-1">
              <span className="font-medium">
                {t("channels.fields.refreshToken")}
              </span>
              <Input
                type="password"
                autoComplete="off"
                value={form.refreshToken}
                onChange={e => onChange({ refreshToken: e.target.value })}
              />
            </label>
          ) : null}
          <QueueSelect
            value={form.queueId}
            onChange={queueId => onChange({ queueId })}
          />
          {error ? <p className="text-destructive">{error}</p> : null}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            {t("common.cancel")}
          </Button>
          <Button onClick={onSubmit} disabled={!isComplete || isSaving}>
            {isSaving ? t("channels.saving") : t("channels.create")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
